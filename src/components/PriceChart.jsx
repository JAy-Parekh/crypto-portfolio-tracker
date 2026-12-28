import React, { useEffect, useRef, useState } from 'react';
import { formatPoint, formatPrice, formatTick } from '../utils/format';
import './PriceChart.css';

const HEIGHT = 360;
const PAD = { top: 52, right: 84, bottom: 32, left: 4 };

// Round steps such as 1, 2, 2.5 or 5 make easy-to-read price lines
const getPriceLines = (min, max) => {
  const rough = (max - min) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough);
  const lines = [];
  for (let n = Math.ceil(min / step); n * step <= max; n += 1) lines.push(n * step);
  return lines;
};

const PriceChart = ({ points, period, name }) => {
  const frameRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => setSelected(null), [points]);

  const prices = points.map((point) => point.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const margin = (high - low) * 0.08 || high * 0.01 || 1;
  const min = low - margin;
  const max = high + margin;
  const start = points[0].timestamp;
  const end = points[points.length - 1].timestamp;

  const x = (time) => PAD.left + ((time - start) / (end - start)) * (width - PAD.left - PAD.right);
  const y = (price) => PAD.top + ((max - price) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom);

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.timestamp).toFixed(1)},${y(p.price).toFixed(1)}`).join('');
  const direction = prices[prices.length - 1] >= prices[0] ? 'up' : 'down';
  const tickCount = width < 600 ? 3 : 6;
  const ticks = Array.from({ length: tickCount }, (_, i) => start + ((end - start) * i) / (tickCount - 1));
  const active = selected === null ? null : points[selected];

  const selectNearest = (event) => {
    const mouse = event.clientX - frameRef.current.getBoundingClientRect().left;
    let nearest = 0;
    points.forEach((point, i) => {
      if (Math.abs(x(point.timestamp) - mouse) < Math.abs(x(points[nearest].timestamp) - mouse)) nearest = i;
    });
    setSelected(nearest);
  };

  const moveWithKeys = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setSelected((current) =>
      Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + move))
    );
  };

  return (
    <div
      className={`price-chart ${direction}`}
      ref={frameRef}
      tabIndex={0}
      role='group'
      aria-label={`${name} price chart. Use the left and right arrow keys to read prices.`}
      onPointerMove={selectNearest}
      onPointerDown={selectNearest}
      onPointerLeave={() => setSelected(null)}
      onBlur={() => setSelected(null)}
      onKeyDown={moveWithKeys}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} aria-hidden='true'>
          {getPriceLines(min, max).map((price) => (
            <g key={price}>
              <line className='grid' x1={0} x2={width - PAD.right} y1={y(price)} y2={y(price)} />
              <text x={width} y={y(price) + 4} textAnchor='end'>{formatPrice(price)}</text>
            </g>
          ))}
          {ticks.map((time, i) => (
            <text
              key={time}
              x={x(time)}
              y={HEIGHT - 8}
              textAnchor={i === 0 ? 'start' : i === tickCount - 1 ? 'end' : 'middle'}
            >
              {formatTick(time, period)}
            </text>
          ))}
          <path className='line' d={line} />
          {active && (
            <>
              <line className='cursor' x1={x(active.timestamp)} x2={x(active.timestamp)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />
              <circle cx={x(active.timestamp)} cy={y(active.price)} r={5} />
            </>
          )}
        </svg>
      )}
      <div
        className='chart-tip'
        aria-live='polite'
        hidden={!active}
        style={active ? { left: Math.min(Math.max(x(active.timestamp), 80), Math.max(width - 80, 80)) } : undefined}
      >
        {active && (
          <>
            <strong>{formatPrice(active.price)}</strong>
            <span>{formatPoint(active.timestamp, period)}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default PriceChart;
