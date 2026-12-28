import { useEffect, useState } from 'react';

// Works like useState, but keeps the value in the browser after a refresh
const useSavedState = (key, fallback, isValid) => {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return isValid(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private windows can block storage. The app still works without it.
    }
  }, [key, value]);

  return [value, setValue];
};

export default useSavedState;
