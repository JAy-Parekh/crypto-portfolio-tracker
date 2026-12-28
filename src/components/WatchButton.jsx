import React from 'react';
import { FaRegStar, FaStar } from 'react-icons/fa';
import { useSettings } from '../context/SettingsContext';
import './WatchButton.css';

const WatchButton = ({ uuid, name, showText = false }) => {
  const { watchlist, toggleWatch } = useSettings();
  const watched = watchlist.includes(uuid);

  return (
    <button
      type='button'
      className={showText ? 'watch with-text' : 'watch'}
      aria-pressed={watched}
      aria-label={showText ? undefined : `Watch ${name}`}
      onClick={() => toggleWatch(uuid)}
    >
      {watched ? <FaStar /> : <FaRegStar />}
      {showText && (watched ? 'In watchlist' : 'Add to watchlist')}
    </button>
  );
};

export default WatchButton;
