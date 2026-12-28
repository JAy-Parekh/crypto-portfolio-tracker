import { useMemo } from 'react';
import { calculatePortfolio } from '../utils/portfolio';
import useSavedState from './useSavedState';

const isTrade = (trade) =>
  Boolean(trade) &&
  [trade.id, trade.uuid, trade.name, trade.symbol].every((text) => typeof text === 'string') &&
  ['buy', 'sell'].includes(trade.type) &&
  /^\d{4}-\d{2}-\d{2}$/.test(trade.date) &&
  trade.quantity > 0 && trade.price >= 0 && trade.fee >= 0;

const isTradeList = (value) => Array.isArray(value) && value.every(isTrade);

const formatQuantity = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 8 });

const usePortfolio = () => {
  const [trades, setTrades] = useSavedState('crypto-tracker-trades', [], isTradeList);
  const result = useMemo(() => calculatePortfolio(trades), [trades]);

  // Both return an error message, or an empty string if the change was saved
  const addTrade = (trade) => {
    const next = [...trades, { ...trade, id: `${Date.now()}-${Math.random()}` }];
    const { problem } = calculatePortfolio(next);
    if (problem) {
      return `You held ${formatQuantity(problem.available)} ${problem.trade.symbol} on ${problem.trade.date}, so you can't sell ${formatQuantity(problem.trade.quantity)}.`;
    }
    setTrades(next);
    return '';
  };

  const removeTrade = (id) => {
    const next = trades.filter((trade) => trade.id !== id);
    const { problem } = calculatePortfolio(next);
    if (problem) {
      return `Remove the ${problem.trade.symbol} sale on ${problem.trade.date} first. It needs the coins from this purchase.`;
    }
    setTrades(next);
    return '';
  };

  return { trades, ...result, addTrade, removeTrade };
};

export default usePortfolio;
