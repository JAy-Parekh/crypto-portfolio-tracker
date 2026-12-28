import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import MarketMap from './MarketMap';
import Status from './Status';
import './Hero.css';

const Hero = ({ market }) => {
  const { currency } = useSettings();
  const { coins, loading, error, retry } = market;

  return (
    <section className='hero container' id='market'>
      <div className='hero-text'>
        <h1>See where the crypto market is moving</h1>
        <div>
          <p>Prices, 24-hour change, volume and market cap for the top 50 coins, in {currency === 'CAD' ? 'Canadian' : 'US'} dollars.</p>
          <Link to='/crypto' className='btn'>Browse all coins</Link>
        </div>
      </div>

      <div className='map-frame'>
        {coins.length > 0
          ? <MarketMap coins={coins} />
          : <Status loading={loading} error={error} onRetry={retry} />}
      </div>
      <p className='map-note'>
        Bigger tiles are bigger coins by market cap. Green is up and red is down over 24 hours.
      </p>
    </section>
  );
};

export default Hero;
