import React, { createContext, useContext, useEffect, useMemo } from 'react';
import useSavedState from '../hooks/useSavedState';

const SettingsContext = createContext(null);

const isCurrency = (value) => value === 'CAD' || value === 'USD';
const isTheme = (value) => value === 'light' || value === 'dark';
const isIdList = (value) => Array.isArray(value) && value.every((id) => typeof id === 'string');

// The first visit follows the computer or phone setting
const getDeviceTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const SettingsProvider = ({ children }) => {
  const [currency, setCurrency] = useSavedState('crypto-tracker-currency', 'CAD', isCurrency);
  const [watchlist, setWatchlist] = useSavedState('crypto-tracker-watchlist', [], isIdList);
  const [theme, setTheme] = useSavedState('crypto-tracker-theme', getDeviceTheme(), isTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const settings = useMemo(() => ({
    currency,
    setCurrency,
    theme,
    toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    watchlist,
    toggleWatch: (uuid) =>
      setWatchlist((ids) => (ids.includes(uuid) ? ids.filter((id) => id !== uuid) : [...ids, uuid])),
  }), [currency, setCurrency, theme, setTheme, watchlist, setWatchlist]);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
