# Crypto Portfolio Tracker

Track the top 50 cryptocurrencies in Canadian or US dollars. Built with React, Express and the Coinranking API.

![Market map on the home page](docs/home.png)

*Screenshots use sample data.*

## Features

- Market map where bigger tiles are bigger coins, coloured by 24-hour change
- Coin list with search, sorting and a watchlist
- A page for each coin with an interactive chart (24 hours to 1 year), price history and key numbers
- Portfolio tracker with adjusted cost base (ACB), gains by tax year and CSV download
- CAD and USD prices, light and dark mode
- Works on phones and with a keyboard

| All coins | Coin page |
|---|---|
| ![Coin list](docs/all-coins.png) | ![Coin page with chart](docs/coin.png) |

| Portfolio | Dark mode |
|---|---|
| ![Portfolio page](docs/portfolio.png) | ![Dark home page](docs/dark.png) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer, and a RapidAPI key subscribed to the Coinranking API.

1. Install the packages: `npm install`
2. Copy `.env.example`, name the copy `.env`, and paste in your key.
3. Start the app: `npm start`

The app opens at http://localhost:3000. Run the tests with `npm test`.

## How it works

```
Browser (React, port 3000)  ->  Express server (port 4000)  ->  Coinranking API
```

- **The API key stays on the server.** The browser only calls `/api`, so the key never appears in the website code. The server accepts only known currencies, chart periods and coin IDs.
- **Answers are saved for one minute.** Repeated requests share one API call, which protects the monthly quota.
- **The market map is a squarified treemap** (`src/utils/treemap.js`). It fills each row while that keeps tiles close to square. Tile area uses the square root of market cap, so Bitcoin does not cover the whole map.
- **The chart is plain SVG** (`src/components/PriceChart.jsx`), with no chart library.
- **The portfolio uses weighted average cost** (`src/utils/portfolio.js`). Buying adds the price and fee to a coin's ACB. Selling removes the same share of ACB as the share of coins sold. Gain = proceeds - selling fee - ACB of the coins sold.
- **Losses get a 30-day check.** The app flags a possible superficial loss, but does not adjust the totals for it.
- **Settings, watchlist and trades** are saved in the browser's local storage.

## Folders

```
server/          Express API
src/components/  Pages and page parts
src/context/     Currency, theme and watchlist
src/hooks/       Data loading and saving
src/utils/       Number formats, treemap and portfolio maths
tests/           Server, utility and page tests
```

## Limits

- The app runs on your own computer only.
- Trades are saved in one browser only. Clearing browser data deletes them, so download the CSV as a record. The app cannot load that file back in.
- The portfolio knows only the coins in the current top 50, and does not cover staking, mining, gifts or business income.
- Prices can be up to one minute old, and do not refresh by themselves.
- For information only, not financial or tax advice.
