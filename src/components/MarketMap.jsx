import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { changeClass, formatChange, formatPrice } from '../utils/format';
import { buildTreemap } from '../utils/treemap';
import './MarketMap.css';

const MarketMap = ({ coins }) => {
  const mapRef = useRef(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  // Rebuild the map when the screen size changes
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);

  // The square root stops Bitcoin from covering almost the whole map
  const items = coins
    .map((coin) => ({ coin, size: Math.sqrt(parseFloat(coin.marketCap) || 0) }))
    .filter((item) => item.size > 0)
    .sort((a, b) => b.size - a.size)
    .slice(0, box.width < 600 ? 8 : 14);

  return (
    <ul className='market-map' ref={mapRef}>
      {buildTreemap(items, box.width, box.height).map(({ coin, x, y, width, height }) => (
        <li key={coin.uuid} style={{ left: x, top: y, width, height }}>
          <Link to={`/coin/${coin.uuid}`} className={`tile ${changeClass(coin.change)}`}>
            <strong>{coin.symbol}</strong>
            <span className='tile-price'>{formatPrice(coin.price)}</span>
            <span>{formatChange(coin.change)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default MarketMap;
