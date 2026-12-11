import { cgGet } from "./client";

const vs = (currency) => currency.toLowerCase();

export const fetchMarkets = (currency, options) =>
  cgGet(
    "/coins/markets",
    {
      vs_currency: vs(currency),
      order: "market_cap_desc",
      per_page: 100,
      page: 1,
      sparkline: true,
      price_change_percentage: "1h,24h,7d",
    },
    { ttl: 60_000, ...options }
  );

export const fetchMostTraded = (currency, options) =>
  cgGet(
    "/coins/markets",
    {
      vs_currency: vs(currency),
      order: "volume_desc",
      per_page: 15,
      page: 1,
      sparkline: false,
      price_change_percentage: "24h",
    },
    { ttl: 120_000, ...options }
  );

export const fetchGlobal = (options) =>
  cgGet("/global", {}, { ttl: 300_000, ...options });

export const fetchCoin = (id, options) =>
  cgGet(
    `/coins/${encodeURIComponent(id)}`,
    {
      localization: false,
      tickers: false,
      community_data: false,
      developer_data: false,
      sparkline: false,
    },
    { ttl: 60_000, ...options }
  );

export const fetchMarketChart = (id, days, currency, options) =>
  cgGet(
    `/coins/${encodeURIComponent(id)}/market_chart`,
    { vs_currency: vs(currency), days },
    { ttl: days <= 1 ? 120_000 : 600_000, ...options }
  );
