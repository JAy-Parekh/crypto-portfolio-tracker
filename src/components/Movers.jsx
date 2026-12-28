import React from 'react';
import { Link } from 'react-router-dom';
import { changeClass, formatChange, formatPrice } from '../utils/format';
import './Movers.css';

const MoverList = ({ title, coins, emptyText }) => (
  <div>
    <h3>{title}</h3>
    {coins.length === 0 && <p className='movers-empty'>{emptyText}</p>}
    <ul>
      {coins.map((coin) => (
        <li key={coin.uuid}>
          <Link to={`/coin/${coin.uuid}`}>
          <img src={coin.iconUrl} alt='' width={32} height={32} />
          <span className='mover-name'>{coin.name}</span>
          <span>{formatPrice(coin.price)}</span>
          <span className={`mover-change ${changeClass(coin.change)}`}>{formatChange(coin.change)}</span>
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Movers = ({ coins }) => {
  const sorted = coins
    .filter((coin) => changeClass(coin.change))
    .sort((a, b) => b.change - a.change);
  const gainers = sorted.filter((coin) => coin.change > 0).slice(0, 5);
  const losers = sorted.filter((coin) => coin.change < 0).reverse().slice(0, 5);

  return (
    <section className='movers container' id='movers'>
      <h2>Biggest moves in 24 hours</h2>
      <div className='movers-grid'>
        <MoverList title='Up the most' coins={gainers} emptyText='No coins are up right now.' />
        <MoverList title='Down the most' coins={losers} emptyText='No coins are down right now.' />
      </div>
    </section>
  );
};

export default Movers;
