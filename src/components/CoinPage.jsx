import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import useApi from '../hooks/useApi';
import { changeClass, formatAmount, formatChange, formatCompact, formatDate, formatPrice } from '../utils/format';
import PriceHistory from './PriceHistory';
import Status from './Status';
import WatchButton from './WatchButton';
import './CoinPage.css';

// Some descriptions contain HTML, so this keeps only the text
const toPlainText = (html) =>
  new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim();

const isWebLink = (url) => /^https?:\/\//i.test(url || '');

const getStats = (coin) => [
  ['Market cap', formatCompact(coin.marketCap)],
  ['24-hour volume', formatCompact(coin['24hVolume'])],
  ['Fully diluted value', formatCompact(coin.fullyDilutedMarketCap)],
  ['All-time high', formatPrice(coin.allTimeHigh?.price), formatDate(coin.allTimeHigh?.timestamp)],
  ['Circulating supply', formatAmount(coin.supply?.circulating)],
  ['Total supply', formatAmount(coin.supply?.total)],
  ['Max supply', coin.supply?.max ? formatAmount(coin.supply.max) : 'No limit listed'],
  ['Exchanges', coin.numberOfExchanges?.toLocaleString('en-US') ?? 'N/A'],
  ['Markets', coin.numberOfMarkets?.toLocaleString('en-US') ?? 'N/A'],
];

const getLinks = (coin) => {
  const links = [{ type: 'website', url: coin.websiteUrl }, ...(coin.links ?? [])];
  return links.filter(
    (link, i) => isWebLink(link.url) && links.findIndex((other) => other.url === link.url) === i
  );
};

const CoinPage = () => {
  const { uuid } = useParams();
  const { currency } = useSettings();
  const { data, loading, error, retry } = useApi(`/api/coins/${encodeURIComponent(uuid)}?currency=${currency}`);
  const coin = data?.coin;

  if (!coin) {
    return (
      <div className='coin-page container'>
        <Link to='/crypto' className='back'>Back to all coins</Link>
        <Status loading={loading} error={error} onRetry={retry} label='Loading coin...' />
      </div>
    );
  }

  const description = toPlainText(coin.description);
  const links = getLinks(coin);

  return (
    <div className='coin-page container'>
      <Link to='/crypto' className='back'>Back to all coins</Link>

      <header className='coin-header'>
        <img src={coin.iconUrl} alt='' width={56} height={56} />
        <div>
          <h1>{coin.name}</h1>
          <p>{coin.symbol}, rank {coin.rank} by market cap</p>
        </div>
        <div className='coin-price'>
          <strong>{formatPrice(coin.price)}</strong>
          <p><span className={changeClass(coin.change)}>{formatChange(coin.change)}</span> in 24 hours, {currency}</p>
        </div>
        <WatchButton uuid={uuid} name={coin.name} showText />
      </header>

      <div className='coin-layout'>
        <div>
          <PriceHistory key={uuid} uuid={encodeURIComponent(uuid)} name={coin.name} />
        </div>

        <aside>
          <h2>Key numbers</h2>
          <dl>
            {getStats(coin).map(([label, value, note]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}{note && <span>{note}</span>}</dd>
              </div>
            ))}
          </dl>

          {description && (
            <>
              <h2>About {coin.name}</h2>
              <p className='coin-description'>{description}</p>
            </>
          )}

          {links.length > 0 && (
            <>
              <h2>Links</h2>
              <ul className='coin-links'>
                {links.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target='_blank' rel='noreferrer'>{link.type || link.name}</a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CoinPage;
