import { describe, expect, it } from 'vitest';
import { calculatePortfolio, groupSalesByYear, tradesToCsv } from '../src/utils/portfolio';

let nextId = 0;
const trade = (type, date, quantity, price, fee = 0, uuid = 'btc') => ({
  id: String((nextId += 1)), uuid, name: uuid, symbol: uuid.toUpperCase(), type, date, quantity, price, fee,
});

describe('adjusted cost base', () => {
  it('averages purchases and includes buying fees', () => {
    const { holdings } = calculatePortfolio([
      trade('buy', '2025-01-01', 1, 100, 10),
      trade('buy', '2025-02-01', 1, 200, 10),
    ]);
    expect(holdings[0]).toMatchObject({ quantity: 2, acb: 320 });
  });

  it('takes the ACB share and the selling fee off the gain', () => {
    const { holdings, sales } = calculatePortfolio([
      trade('buy', '2025-01-01', 2, 150, 20),
      trade('sell', '2025-06-01', 1, 300, 5),
    ]);
    expect(sales[0]).toMatchObject({ proceeds: 300, acb: 160, gain: 135 });
    expect(holdings[0]).toMatchObject({ quantity: 1, acb: 160 });
  });

  it('uses trade dates, not the order they were typed in', () => {
    const { sales, problem } = calculatePortfolio([
      trade('sell', '2025-06-01', 1, 300),
      trade('buy', '2025-01-01', 1, 100),
    ]);
    expect(problem).toBeNull();
    expect(sales[0].gain).toBe(200);
  });

  it('keeps coins separate', () => {
    const { holdings } = calculatePortfolio([
      trade('buy', '2025-01-01', 1, 100, 0, 'btc'),
      trade('buy', '2025-01-01', 1, 10, 0, 'eth'),
    ]);
    expect(holdings.map((holding) => holding.acb)).toEqual([100, 10]);
  });

  it('leaves nothing behind after selling small fractions', () => {
    const { holdings, problem } = calculatePortfolio([
      trade('buy', '2025-01-01', 0.1, 100),
      trade('buy', '2025-01-02', 0.2, 100),
      trade('sell', '2025-01-03', 0.3, 100),
    ]);
    expect(problem).toBeNull();
    expect(holdings).toEqual([]);
  });

  it('refuses to sell more than was held that day', () => {
    const { problem } = calculatePortfolio([
      trade('sell', '2025-01-01', 1, 100),
      trade('buy', '2025-01-02', 1, 100),
    ]);
    expect(problem.available).toBe(0);
  });
});

describe('possible superficial loss', () => {
  const lossWithRebuy = (rebuyDate) =>
    calculatePortfolio([
      trade('buy', '2025-01-01', 1, 100),
      trade('sell', '2025-06-01', 1, 50),
      trade('buy', rebuyDate, 1, 50),
    ]).sales[0].superficial;

  it('flags a rebuy up to 30 days later', () => {
    expect(lossWithRebuy('2025-07-01')).toBe(true);
    expect(lossWithRebuy('2025-07-02')).toBe(false);
  });

  it('does not flag gains, or losses where everything was sold', () => {
    const gain = calculatePortfolio([trade('buy', '2025-05-20', 2, 10), trade('sell', '2025-06-01', 1, 50)]);
    const soldAll = calculatePortfolio([trade('buy', '2025-05-20', 1, 100), trade('sell', '2025-06-01', 1, 50)]);
    expect(gain.sales[0].superficial).toBe(false);
    expect(soldAll.sales[0].superficial).toBe(false);
  });
});

it('adds up sales for each tax year', () => {
  const { sales } = calculatePortfolio([
    trade('buy', '2024-01-01', 3, 100),
    trade('sell', '2024-12-31', 1, 150),
    trade('sell', '2025-01-01', 1, 90),
  ]);
  expect(groupSalesByYear(sales).map(({ year, gain }) => [year, gain])).toEqual([['2025', -10], ['2024', 50]]);
});

it('stops spreadsheet formulas in the CSV', () => {
  const csv = tradesToCsv([{ ...trade('buy', '2025-01-01', 1, 100), name: '=HYPERLINK("x")' }], []);
  expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
});
