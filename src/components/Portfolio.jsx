import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import usePortfolio from '../hooks/usePortfolio';
import { changeClass, formatDate, formatPrice } from '../utils/format';
import { groupSalesByYear, tradesToCsv } from '../utils/portfolio';
import Status from './Status';
import TradeForm from './TradeForm';
import './Portfolio.css';

const formatMoney = (value) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }); // shows a plain $

const formatGain = (value) => `${value > 0 ? '+' : ''}${formatMoney(value)}`;
const formatQuantity = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 8 });
const formatDay = (date) => formatDate(Date.parse(`${date}T12:00:00`) / 1000);
const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);

const downloadCsv = (trades, sales) => {
  // The first character tells Excel to read the file as UTF-8
  const file = new Blob(['\uFEFF', tradesToCsv(trades, sales)], { type: 'text/csv' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'crypto-tracker-trades.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const Portfolio = () => {
  // Tax records must be in Canadian dollars, so this page ignores the USD switch
  const { data, loading, error, retry } = useApi('/api/coins?currency=CAD');
  const { trades, holdings, sales, addTrade, removeTrade } = usePortfolio();
  const [removeError, setRemoveError] = useState('');

  const coins = data?.coins ?? [];
  const prices = new Map(coins.map((coin) => [coin.uuid, parseFloat(coin.price)]));
  const rows = holdings
    .map((holding) => {
      const price = prices.get(holding.uuid);
      const value = Number.isFinite(price) ? price * holding.quantity : null;
      return { ...holding, price, value, gain: value === null ? null : value - holding.acb };
    })
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const allPriced = rows.every((row) => row.value !== null);
  const totalGain = sum(rows, 'gain');
  const years = groupSalesByYear(sales);

  return (
    <div className='portfolio container'>
      <header>
        <h1>Portfolio</h1>
        <p>Everything here is in Canadian dollars and saved only in this browser.</p>
      </header>

      {trades.length > 0 && (
        <dl className='portfolio-summary'>
          <div><dt>Value now</dt><dd>{allPriced ? formatMoney(sum(rows, 'value')) : 'N/A'}</dd></div>
          <div><dt>Adjusted cost base</dt><dd>{formatMoney(sum(rows, 'acb'))}</dd></div>
          <div>
            <dt>Gain if sold now</dt>
            <dd className={allPriced ? changeClass(totalGain) : ''}>{allPriced ? formatGain(totalGain) : 'N/A'}</dd>
          </div>
          <div>
            <dt>Gain from sales</dt>
            <dd className={changeClass(sum(sales, 'gain'))}>{formatGain(sum(sales, 'gain'))}</dd>
          </div>
        </dl>
      )}

      <div className='portfolio-layout'>
        <div className='portfolio-tables'>
          {(loading || error) && <Status loading={loading} error={error} onRetry={retry} label='Loading prices...' />}
          {!loading && !error && !allPriced && (
            <p>Some of your coins are no longer in the top 50, so their price is not available.</p>
          )}

          <section>
            <h2>What you hold</h2>
            {rows.length === 0 ? (
              <p className='empty'>{trades.length === 0 ? 'Add your first purchase to see its value and cost base here.' : 'You have sold everything.'}</p>
            ) : (
              <div className='table-scroll' tabIndex={0} role='region' aria-label='What you hold'>
                <table>
                  <thead>
                    <tr><th>Coin</th><th>Amount</th><th>Price</th><th>Value</th><th>ACB</th><th>Gain</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.uuid}>
                        <td>
                          <Link to={`/coin/${row.uuid}`} className='holding-name'>
                            <img src={row.iconUrl} alt='' width={26} height={26} />{row.symbol}
                          </Link>
                        </td>
                        <td>{formatQuantity(row.quantity)}</td>
                        <td>{formatPrice(row.price)}</td>
                        <td>{row.value === null ? 'N/A' : formatMoney(row.value)}</td>
                        <td>{formatMoney(row.acb)}</td>
                        <td className={changeClass(row.gain)}>{row.gain === null ? 'N/A' : formatGain(row.gain)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {years.length > 0 && (
            <section>
              <h2>Gains by tax year</h2>
              <div className='table-scroll' tabIndex={0} role='region' aria-label='Gains by tax year'>
                <table>
                  <thead>
                    <tr><th>Year</th><th>Proceeds</th><th>ACB</th><th>Selling fees</th><th>Gain or loss</th></tr>
                  </thead>
                  <tbody>
                    {years.map((year) => (
                      <tr key={year.year}>
                        <td>{year.year}</td>
                        <td>{formatMoney(year.proceeds)}</td>
                        <td>{formatMoney(year.acb)}</td>
                        <td>{formatMoney(year.fees)}</td>
                        <td className={changeClass(year.gain)}>{formatGain(year.gain)}{year.superficial && ' *'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {years.some((year) => year.superficial) && (
                <p className='tax-warning'>
                  * Includes a possible superficial loss: you bought the same coin within 30 days of selling it at a loss, and still held some after that. You may not be able to claim that loss. These totals do not adjust for it.
                </p>
              )}
            </section>
          )}

          {trades.length > 0 && (
            <section>
              <div className='trades-top'>
                <h2>Your trades</h2>
                <button type='button' className='text-button' onClick={() => downloadCsv(trades, sales)}>Download CSV</button>
              </div>
              {removeError && <p role='alert' className='loss'>{removeError}</p>}
              <div className='table-scroll' tabIndex={0} role='region' aria-label='Your trades'>
                <table>
                  <thead>
                    <tr><th>Date</th><th>Trade</th><th>Price</th><th>Fee</th><th>Gain</th><th><span className='sr-only'>Remove</span></th></tr>
                  </thead>
                  <tbody>
                    {[...trades].sort((a, b) => b.date.localeCompare(a.date)).map((trade) => {
                      const sale = sales.find((item) => item.id === trade.id);
                      return (
                        <tr key={trade.id}>
                          <td>{formatDay(trade.date)}</td>
                          <td>{trade.type === 'buy' ? 'Bought' : 'Sold'} {formatQuantity(trade.quantity)} {trade.symbol}</td>
                          <td>{formatPrice(trade.price)}</td>
                          <td>{formatMoney(trade.fee)}</td>
                          <td className={sale ? changeClass(sale.gain) : ''}>{sale && formatGain(sale.gain)}{sale?.superficial && ' *'}</td>
                          <td>
                            <button
                              type='button'
                              className='text-button'
                              aria-label={`Remove ${trade.symbol} trade on ${trade.date}`}
                              onClick={() => {
                                if (window.confirm(`Remove this ${trade.symbol} trade? This can't be undone.`)) {
                                  setRemoveError(removeTrade(trade.id));
                                }
                              }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <aside>
          <TradeForm coins={coins} onAdd={(trade) => { setRemoveError(''); return addTrade(trade); }} />
        </aside>
      </div>

      <p className='tax-note'>
        This is an estimate to help you keep records, not tax advice. It treats your trades as investments. Frequent trading can count as business income, which is taxed differently. Check your numbers with the CRA guide or an accountant.
      </p>
    </div>
  );
};

export default Portfolio;
