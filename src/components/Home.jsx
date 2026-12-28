import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import useCoins from '../hooks/useCoins';
import Hero from './Hero';
import Movers from './Movers';
import About from './About';

function Home() {
  const market = useCoins();
  const { hash, key } = useLocation();
  const hasCoins = market.coins.length > 0;

  // Sections below the map move when coins load, so scroll again after that
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key, hasCoins]);

  return (
    <>
      <Hero market={market} />
      {hasCoins && <Movers coins={market.coins} />}
      <About />
    </>
  );
}

export default Home;
