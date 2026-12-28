import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import Crypto from '../src/components/Crypto';
import { SettingsProvider } from '../src/context/SettingsContext';

const coins = [
  { uuid: 'a', rank: 1, name: 'Bitcoin', symbol: 'BTC', price: '90000', change: '1', marketCap: '900', '24hVolume': '20' },
  { uuid: 'b', rank: 2, name: 'Dogecoin', symbol: 'DOGE', price: '0.2', change: '8', marketCap: '100', '24hVolume': '10' },
];

beforeEach(async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ coins }))));
  render(<SettingsProvider><MemoryRouter><Crypto /></MemoryRouter></SettingsProvider>);
  await screen.findByText('Bitcoin');
});

const shownCoins = () => screen.getAllByRole('link').map((link) => link.textContent);

it('finds a coin by its symbol', async () => {
  await userEvent.type(screen.getByRole('searchbox'), 'doge');
  expect(shownCoins()).toEqual(['DogecoinDOGE']);
});

it('sorts by 24h change', async () => {
  await userEvent.click(screen.getByRole('button', { name: '24h change' }));
  expect(shownCoins()).toEqual(['DogecoinDOGE', 'BitcoinBTC']);
});

it('shows only starred coins in the watchlist', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Watch Dogecoin' }));
  await userEvent.click(screen.getByRole('button', { name: 'Watchlist' }));
  expect(shownCoins()).toEqual(['DogecoinDOGE']);
  expect(localStorage.getItem('crypto-tracker-watchlist')).toBe('["b"]');
});
