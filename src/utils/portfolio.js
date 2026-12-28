// Works out holdings and gains with the weighted average cost method:
// - buying adds the price paid and the fee to the adjusted cost base (ACB)
// - selling removes the same share of the ACB as the share of coins sold
// - gain = amount received - fee - ACB of the coins sold
// All amounts must be in Canadian dollars.

const TINY = 1e-9; // hides rounding leftovers such as 0.1 + 0.2 - 0.3
const DAY = 24 * 60 * 60 * 1000;
const LOSS_WINDOW = 30;

const toDay = (date) => Date.parse(`${date}T00:00:00Z`) / DAY;

// Trades on the same date keep the order they were added in
const sortByDate = (trades) => [...trades].sort((a, b) => a.date.localeCompare(b.date));

const quantityAtEndOf = (trades, day) =>
  trades
    .filter((trade) => toDay(trade.date) <= day)
    .reduce((sum, trade) => sum + (trade.type === 'buy' ? trade.quantity : -trade.quantity), 0);

// A loss may be "superficial" if the same coin was bought from 30 days before
// to 30 days after the sale, and some is still held when that period ends
const mayBeSuperficial = (sale, trades) => {
  const saleDay = toDay(sale.date);
  const boughtNearby = trades.some(
    (trade) => trade.type === 'buy' && Math.abs(toDay(trade.date) - saleDay) <= LOSS_WINDOW
  );
  return boughtNearby && quantityAtEndOf(trades, saleDay + LOSS_WINDOW) > TINY;
};

export const calculatePortfolio = (trades) => {
  const holdings = new Map();
  const sales = [];
  let problem = null;

  for (const trade of sortByDate(trades)) {
    const { uuid, name, symbol, iconUrl, quantity, price, fee } = trade;
    const holding = holdings.get(uuid) ?? { uuid, name, symbol, iconUrl, quantity: 0, acb: 0 };

    if (trade.type === 'buy') {
      holding.quantity += quantity;
      holding.acb += quantity * price + fee;
    } else {
      if (quantity > holding.quantity + TINY) {
        problem ??= { trade, available: holding.quantity };
        continue;
      }
      const acb = holding.acb * Math.min(1, quantity / holding.quantity);
      const proceeds = quantity * price;
      sales.push({ ...trade, proceeds, acb, gain: proceeds - fee - acb });

      holding.quantity -= quantity;
      holding.acb -= acb;
      if (holding.quantity < TINY) {
        holding.quantity = 0;
        holding.acb = 0;
      }
    }
    holdings.set(uuid, holding);
  }

  return {
    holdings: [...holdings.values()].filter((holding) => holding.quantity > 0),
    sales: sales.map((sale) => ({
      ...sale,
      superficial:
        sale.gain < 0 && mayBeSuperficial(sale, trades.filter((trade) => trade.uuid === sale.uuid)),
    })),
    problem,
  };
};

export const groupSalesByYear = (sales) => {
  const years = new Map();
  sales.forEach((sale) => {
    const year = sale.date.slice(0, 4);
    const total = years.get(year) ?? { year, proceeds: 0, acb: 0, fees: 0, gain: 0, superficial: false };
    total.proceeds += sale.proceeds;
    total.acb += sale.acb;
    total.fees += sale.fee;
    total.gain += sale.gain;
    total.superficial ||= sale.superficial;
    years.set(year, total);
  });
  return [...years.values()].sort((a, b) => b.year.localeCompare(a.year));
};

// Quotes protect commas. The leading apostrophe stops a spreadsheet
// from running text that looks like a formula.
const csvCell = (value) => {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export const tradesToCsv = (trades, sales) => {
  const salesById = new Map(sales.map((sale) => [sale.id, sale]));
  const money = (value) => (value === undefined ? '' : value.toFixed(2));
  const rows = sortByDate(trades).map((trade) => {
    const sale = salesById.get(trade.id);
    return [
      trade.date, trade.type, trade.name, trade.symbol, trade.quantity, trade.price, trade.fee,
      money(sale?.proceeds), money(sale?.acb), sale ? Number(money(sale.gain)) : '',
      sale?.superficial ? 'Check' : '',
    ];
  });
  const header = [
    'Date', 'Type', 'Coin', 'Symbol', 'Quantity', 'Price per coin (CAD)', 'Fee (CAD)',
    'Proceeds (CAD)', 'ACB of coins sold (CAD)', 'Gain or loss (CAD)', 'Possible superficial loss',
  ];
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
};
