import React, { useMemo, useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import useApi from '../hooks/useApi';
import { changeClass, formatChange, formatDate, formatPoint, formatPrice } from '../utils/format';
import PriceChart from './PriceChart';
import Status from './Status';
import './PriceHistory.css';

const periods = [
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '3m', label: '3 months' },
  { value: '1y', label: '1 year' },
];
const ROWS = 10;

// Oldest first, without gaps in the data
const cleanHistory = (history = []) =>
  history
    .filter((point) => point.price !== null && point.timestamp)
    .map((point) => ({ price: parseFloat(point.price), timestamp: point.timestamp }))
    .filter((point) => Number.isFinite(point.price))
    .sort((a, b) => a.timestamp - b.timestamp);

// One row for each hour (24h view) or day (all others), newest first
const buildRows = (points, period) => {
  const options = period === '24h'
    ? { day: 'numeric', hour: 'numeric' }
    : { dateStyle: 'medium' };
  const lastPoints = new Map();
  points.forEach((point) => lastPoints.set(formatDate(point.timestamp, options), point));

  return [...lastPoints.values()]
    .map((point, i, all) => ({
      ...point,
      change: i === 0 ? null : (point.price / all[i - 1].price - 1) * 100,
    }))
    .reverse();
};

const PriceHistory = ({ uuid, name }) => {
  const { currency } = useSettings();
  const [period, setPeriod] = useState('7d');
  const [showAll, setShowAll] = useState(false);
  const { data, loading, error, retry } = useApi(`/api/coins/${uuid}/history?currency=${currency}&period=${period}`);

  const points = useMemo(() => cleanHistory(data?.history), [data]);
  const hasChart = points.length > 1;
  const prices = points.map((point) => point.price);
  const rows = hasChart ? buildRows(points, period) : [];
  const change = hasChart ? (prices[prices.length - 1] / prices[0] - 1) * 100 : null;

  const choosePeriod = (value) => {
    setPeriod(value);
    setShowAll(false);
  };

  return (
    <>
      <section className='price-history'>
        <div className='periods' role='group' aria-label='Chart period'>
          {periods.map(({ value, label }) => (
            <button
              key={value}
              type='button'
              aria-pressed={period === value}
              onClick={() => choosePeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {hasChart ? (
          <>
            <dl className='period-summary'>
              <div><dt>Change</dt><dd className={changeClass(change)}>{formatChange(change)}</dd></div>
              <div><dt>Low</dt><dd>{formatPrice(Math.min(...prices))}</dd></div>
              <div><dt>High</dt><dd>{formatPrice(Math.max(...prices))}</dd></div>
            </dl>
            <PriceChart points={points} period={period} name={name} />
          </>
        ) : (
          <div className='chart-empty'>
            <Status loading={loading} error={error} onRetry={retry} label='Loading chart...' />
            {!loading && !error && <p>No price history for this period. Try another one.</p>}
          </div>
        )}
      </section>

      {hasChart && (
        <section className='history-table'>
          <h2>Price history</h2>
          <table>
            <thead>
              <tr>
                <th>{period === '24h' ? 'Time' : 'Date'}</th>
                <th>Price</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {(showAll ? rows : rows.slice(0, ROWS)).map((row) => (
                <tr key={row.timestamp}>
                  <td>{period === '24h' ? formatPoint(row.timestamp, period) : formatDate(row.timestamp)}</td>
                  <td>{formatPrice(row.price)}</td>
                  <td className={changeClass(row.change)}>{row.change === null ? '' : formatChange(row.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > ROWS && (
            <button type='button' className='show-more' onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less' : `Show all ${rows.length} rows`}
            </button>
          )}
        </section>
      )}
    </>
  );
};

export default PriceHistory;
