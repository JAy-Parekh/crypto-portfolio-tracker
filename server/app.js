import express from 'express';

const HOST = 'coinranking1.p.rapidapi.com';
const CACHE_TIME = 60 * 1000;
const MAX_SAVED = 500;
const TIMEOUT = 15 * 1000;

const CURRENCIES = { CAD: '_4s0A3Uuu5ML', USD: 'yhjMzLPhuIDl' };
const PERIODS = ['24h', '7d', '30d', '3m', '1y'];
const COIN_ID = /^[\w-]{1,40}$/;

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const upstreamErrors = {
  401: [502, 'The API key is not valid. Check RAPIDAPI_KEY in the .env file.'],
  403: [502, 'The API key is not valid, or it is not subscribed to the Coinranking API.'],
  404: [404, 'This coin was not found.'],
  429: [429, 'API limit reached. Please try again later.'],
};

export const createApp = ({ apiKey, fetchData = fetch }) => {
  const app = express();
  const cache = new Map();

  const requestData = async (path, params) => {
    if (!apiKey || apiKey.startsWith('paste_')) {
      throw new ApiError(500, 'API key is missing. Add RAPIDAPI_KEY to the .env file, then restart the app.');
    }

    let response;
    try {
      response = await fetchData(`https://${HOST}${path}?${new URLSearchParams(params)}`, {
        headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': HOST },
        signal: AbortSignal.timeout(TIMEOUT),
      });
    } catch {
      throw new ApiError(502, 'Could not reach Coinranking. Please check your internet and try again.');
    }

    if (!response.ok) {
      throw new ApiError(...(upstreamErrors[response.status] ?? [502, 'Coinranking has a problem right now. Please try again later.']));
    }
    return (await response.json()).data;
  };

  // Answers are shared for one minute, which saves the API quota
  const getData = (path, params) => {
    const key = `${path}?${new URLSearchParams(params)}`;
    const saved = cache.get(key);
    if (saved && Date.now() - saved.time < CACHE_TIME) return saved.request;

    const request = requestData(path, params).catch((error) => {
      cache.delete(key);
      throw error;
    });
    if (cache.size >= MAX_SAVED) cache.delete(cache.keys().next().value);
    cache.set(key, { request, time: Date.now() });
    return request;
  };

  const getCurrency = (req) => {
    const code = req.query.currency ?? 'CAD';
    if (!Object.hasOwn(CURRENCIES, code)) throw new ApiError(400, 'Currency must be CAD or USD.');
    return CURRENCIES[code];
  };

  const getCoinId = (req) => {
    if (!COIN_ID.test(req.params.uuid)) throw new ApiError(400, 'This coin link is not valid.');
    return req.params.uuid;
  };

  app.disable('x-powered-by');

  app.get('/api/coins', async (req, res) => {
    res.json(await getData('/coins', {
      referenceCurrencyUuid: getCurrency(req),
      timePeriod: '24h',
      'tiers[0]': '1',
      orderBy: 'marketCap',
      orderDirection: 'desc',
      limit: '50',
      offset: '0',
    }));
  });

  app.get('/api/coins/:uuid', async (req, res) => {
    res.json(await getData(`/coin/${getCoinId(req)}`, {
      referenceCurrencyUuid: getCurrency(req),
      timePeriod: '24h',
    }));
  });

  app.get('/api/coins/:uuid/history', async (req, res) => {
    const period = req.query.period ?? '7d';
    if (!PERIODS.includes(period)) throw new ApiError(400, `Period must be one of: ${PERIODS.join(', ')}.`);
    res.json(await getData(`/coin/${getCoinId(req)}/history`, {
      referenceCurrencyUuid: getCurrency(req),
      timePeriod: period,
    }));
  });

  app.use('/api', () => {
    throw new ApiError(404, 'This address does not exist.');
  });

  // Express needs all four arguments to know this handles errors
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (!(error instanceof ApiError)) console.error(error);
    return res
      .status(error.status ?? 500)
      .json({ message: error instanceof ApiError ? error.message : 'Something went wrong on the server.' });
  });

  return app;
};
