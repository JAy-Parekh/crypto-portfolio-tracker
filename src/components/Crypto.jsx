import React, { useState } from 'react';
import { GoArrowDown, GoArrowUp } from 'react-icons/go';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import useCoins from '../hooks/useCoins';
import { changeClass, formatChange, formatCompact, formatPrice } from '../utils/format';
import Status from './Status';
import WatchButton from './WatchButton';
import './Crypto.css';

const columns = [
  { key: 'price', label: 'Price' },
  { key: 'change', label: '24h change' },
  { key: '24hVolume', label: '24h volume', className: 'hide-mobile' },
  { key: 'marketCap', label: 'Market cap', className: 'hide-mobile' },
];

const sortCoins = (coins, { key, descending }) =>
  [...coins].sort((a, b) => {
    const first = parseFloat(a[key]);
    const second = parseFloat(b[key]);
    // Coins with no data always go last
    if (Number.isNaN(first)) return 1;
    if (Number.isNaN(second)) return -1;
    return descending ? second - first : first - second;
  });

const Crypto = () => {
  const { coins, loading, error, retry } = useCoins();
  const { watchlist } = useSettings();
  const [watchedOnly, setWatchedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'marketCap', descending: true });

  const term = search.trim().toLowerCase();
  const matches = coins.filter(
    (coin) =>
      (!watchedOnly || watchlist.includes(coin.uuid)) &&
      (coin.name.toLowerCase().includes(term) || coin.symbol.toLowerCase().includes(term))
  );
  const visibleCoins = sortCoins(matches, sort);
  const ready = !loading && !error;

  const changeSort = (key) =>
    setSort((current) => ({
      key,
      descending: current.key === key ? !current.descending : true,
    }));

  return (
    <section className='crypto-page container'>
      <div className='crypto-top'>
        <h1>All coins</h1>
        <div className='coin-filter' role='group' aria-label='Coins to show'>
          <button type='button' aria-pressed={!watchedOnly} onClick={() => setWatchedOnly(false)}>All</button>
          <button type='button' aria-pressed={watchedOnly} onClick={() => setWatchedOnly(true)}>Watchlist</button>
        </div>
        <input
          type='search'
          placeholder='Search by name or symbol'
          aria-label='Search coins'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <Status loading={loading} error={error} onRetry={retry} />

      {ready && visibleCoins.length === 0 && (
        <p className='status'>
          {watchedOnly && !term
            ? 'Your watchlist is empty. Go to All and select the star beside a coin.'
            : 'No coins match your search. Try a symbol like BTC.'}
        </p>
      )}

      {ready && visibleCoins.length > 0 && (
        <table>
          <thead>
            <tr>
              <th className='star'><span className='sr-only'>Watchlist</span></th>
              <th className='rank'>Rank</th>
              <th>Coin</th>
              {columns.map(({ key, label, className }) => {
                const active = sort.key === key;
                const direction = sort.descending ? 'descending' : 'ascending';
                return (
                  <th key={key} className={className} aria-sort={active ? direction : 'none'}>
                    <button type='button' onClick={() => changeSort(key)}>
                      {active && (sort.descending ? <GoArrowDown /> : <GoArrowUp />)}
                      {label}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleCoins.map((coin) => (
              <tr key={coin.uuid}>
                <td className='star'><WatchButton uuid={coin.uuid} name={coin.name} /></td>
                <td className='rank'>{coin.rank}</td>
                <td>
                  <Link to={`/coin/${coin.uuid}`} className='coin'>
                    <img src={coin.iconUrl} alt='' width={32} height={32} />
                    <div>
                      <strong>{coin.name}</strong>
                      <span>{coin.symbol}</span>
                    </div>
                  </Link>
                </td>
                <td>{formatPrice(coin.price)}</td>
                <td className={changeClass(coin.change)}>{formatChange(coin.change)}</td>
                <td className='hide-mobile'>{formatCompact(coin['24hVolume'])}</td>
                <td className='hide-mobile'>{formatCompact(coin.marketCap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

export default Crypto;
