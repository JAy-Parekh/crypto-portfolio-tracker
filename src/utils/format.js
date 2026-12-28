const toNumber = (value) => {
  const number = parseFloat(value);
  return Number.isFinite(number) ? number : null;
};

// Coins under $1 need more decimals, or they would show as $0.00
export const formatPrice = (value) => {
  const price = toNumber(value);
  if (price === null) return 'N/A';

  const decimals =
    Math.abs(price) >= 1
      ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      : { minimumFractionDigits: 2, maximumSignificantDigits: 4 };

  return `$${price.toLocaleString('en-US', decimals)}`;
};

// 1300000000000 becomes $1.3T
export const formatCompact = (value) => {
  const number = toNumber(value);
  if (number === null) return 'N/A';
  return `$${number.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })}`;
};

export const formatChange = (value) => {
  const change = toNumber(value);
  if (change === null) return 'N/A';
  return `${change > 0 ? '+' : ''}${change.toFixed(2)}%`;
};

export const changeClass = (value) => {
  const change = toNumber(value);
  if (!change) return '';
  return change > 0 ? 'gain' : 'loss';
};

export const formatAmount = (value) => {
  const number = toNumber(value);
  if (number === null) return 'N/A';
  return number.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 });
};

// The API sends time in seconds
export const formatDate = (timestamp, options = { dateStyle: 'medium' }) =>
  timestamp ? new Date(timestamp * 1000).toLocaleString('en-CA', options) : 'N/A';

const clockTime = { hour: 'numeric', minute: '2-digit' };

// Axis and table labels that suit each chart period
export const formatTick = (timestamp, period) => {
  if (period === '24h') return formatDate(timestamp, clockTime);
  if (period === '1y') return formatDate(timestamp, { month: 'short', year: 'numeric' });
  return formatDate(timestamp, { month: 'short', day: 'numeric' });
};

export const formatPoint = (timestamp, period) =>
  formatDate(
    timestamp,
    period === '24h' || period === '7d'
      ? { month: 'short', day: 'numeric', ...clockTime }
      : { dateStyle: 'medium' }
  );
