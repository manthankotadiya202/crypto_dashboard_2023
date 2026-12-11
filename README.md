# Crypto Dashboard

Live cryptocurrency prices built with React 18, Material UI v5 and Chart.js, powered by the free [CoinGecko API](https://www.coingecko.com/en/api).

**Live site:** https://manthankotadiya202.github.io/crypto_dashboard_2023/

## Features

- **Top 100 coins** with price, 1h / 24h / 7d change, 24h volume, market cap and a 7-day sparkline
- **Sortable columns** and **instant search** (press <kbd>/</kbd> to jump to it)
- **Watchlist**: star any coin; saved in your browser and synced across tabs
- **Global market strip**: total market cap, 24h volume, BTC and ETH dominance
- **Most-traded ticker tape**: pauses on hover and stays still for people who prefer reduced motion
- **Coin pages** with:
  - interactive price chart (24H, 7D, 30D, 90D, 1Y) with crosshair, volume tooltip and range high / low
  - two-way coin ⇄ fiat converter
  - market stats: 24h range bar, ATH distance, FDV, supply progress, 7d / 30d / 1y change
  - sanitized project description with "Read more"
- **5 currencies**: USD, CAD, EUR, GBP, INR (your choice is remembered)
- **Auto-refresh** every 60 s while the tab is visible, plus a manual refresh button
- Responsive down to phone width, keyboard accessible, colour is never the only trend signal

## Under the hood

| Concern | Approach |
| --- | --- |
| Rate limits | `src/api/client.js` caches responses (memory + sessionStorage, per-endpoint TTL), de-duplicates in-flight requests, retries 429s with backoff and falls back to stale data |
| Data fetching | `useApi` hook with cancellation, background polling paused on hidden tabs |
| State | One `CryptoContext` for currency, search and watchlist (`useLocalStorage`) |
| Routing | `HashRouter` + lazy-loaded pages, so deep links work on GitHub Pages |
| Security | CoinGecko HTML descriptions are sanitized with DOMPurify |
| Tests | Jest unit tests for formatters and the API client |
| Deploy | GitHub Actions builds, tests and publishes to `gh-pages` on every push to `main` |

## Project structure

```
src/
  api/          CoinGecko client (cache, retry) and endpoints
  components/   Header, GlobalStats, TickerTape, CoinsTable, PriceChart, Converter, ...
  context/      CryptoContext (currency, search, watchlist)
  hooks/        useApi, useLocalStorage, useDebounce
  pages/        HomePage, CoinPage, NotFound
  utils/        number / currency formatting
  theme.js      MUI theme and palette
```

## Scripts

```bash
npm install
npm start          # dev server on http://localhost:3000
npm test           # unit tests
npm run build      # production build
npm run deploy     # manual deploy to GitHub Pages (CI does this automatically)
```
