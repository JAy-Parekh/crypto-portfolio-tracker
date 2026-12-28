// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.js';

let server;
afterEach(() => server?.close());

const start = async (fetchData, apiKey = 'secret-key') => {
  server = createApp({ apiKey, fetchData }).listen(0, '127.0.0.1');
  await new Promise((resolve) => { server.once('listening', resolve); });
  return (path) => fetch(`http://127.0.0.1:${server.address().port}${path}`);
};

const reply = (status = 200) =>
  vi.fn(async () => new Response(JSON.stringify({ data: { coins: [] } }), { status }));

describe('API server', () => {
  it('uses the key for Coinranking but never sends it to the browser', async () => {
    const fetchData = reply();
    const get = await start(fetchData);
    const response = await get('/api/coins');

    expect(fetchData.mock.calls[0][1].headers['X-RapidAPI-Key']).toBe('secret-key');
    expect(await response.text()).not.toContain('secret-key');
  });

  it('asks for Canadian dollars by default', async () => {
    const fetchData = reply();
    const get = await start(fetchData);
    await get('/api/coins');
    expect(fetchData.mock.calls[0][0]).toContain('referenceCurrencyUuid=_4s0A3Uuu5ML');
  });

  it('reuses an answer instead of spending another API call', async () => {
    const fetchData = reply();
    const get = await start(fetchData);
    await get('/api/coins');
    await get('/api/coins');
    expect(fetchData).toHaveBeenCalledTimes(1);
  });

  it('refuses values it does not know', async () => {
    const fetchData = reply();
    const get = await start(fetchData);
    expect((await get('/api/coins?currency=XYZ')).status).toBe(400);
    expect((await get('/api/coins/abc/history?period=99y')).status).toBe(400);
    expect((await get('/api/coins/..%2Fsecret')).status).toBe(400);
    expect(fetchData).not.toHaveBeenCalled();
  });

  it('explains a used-up quota and does not save the error', async () => {
    const fetchData = reply(429);
    const get = await start(fetchData);
    const response = await get('/api/coins');
    expect(response.status).toBe(429);
    expect((await response.json()).message).toMatch(/limit reached/);
    await get('/api/coins');
    expect(fetchData).toHaveBeenCalledTimes(2);
  });

  it('says when the key is missing', async () => {
    const get = await start(reply(), '');
    expect((await (await get('/api/coins')).json()).message).toMatch(/key is missing/);
  });
});
