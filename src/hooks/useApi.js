import { useCallback, useEffect, useState } from 'react';

const EMPTY = { path: null, data: null, error: '' };
const NETWORK_ERROR = 'Could not load the data. Check that the app server is running, then try again.';

const getJson = async (path, signal) => {
  const response = await fetch(path, { signal });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.message ?? NETWORK_ERROR);
  return body;
};

const useApi = (path) => {
  const [result, setResult] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const finish = (data, error) => {
      if (!controller.signal.aborted) setResult({ path, data, error });
    };

    getJson(path, controller.signal)
      .then((data) => finish(data, ''))
      .catch((error) => finish(null, error instanceof TypeError ? NETWORK_ERROR : error.message));

    // Cancels the old request when the page or period changes
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => {
    setResult(EMPTY);
    setAttempt((count) => count + 1);
  }, []);

  // A result for an older path means the new one is still loading
  const loading = result.path !== path;

  return {
    data: loading ? null : result.data,
    error: loading ? '' : result.error,
    loading,
    retry,
  };
};

export default useApi;
