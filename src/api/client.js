import axios from "axios";

/**
 * Thin wrapper around axios for the CoinGecko public API.
 *
 * - Caches responses in memory and sessionStorage with a per-request TTL, so
 *   navigating back and forth does not burn through the free rate limit.
 * - De-duplicates identical requests that are in flight at the same time.
 * - Retries 429 / network errors with exponential backoff.
 * - Falls back to stale cached data if every retry fails.
 */

const http = axios.create({
  baseURL: "https://api.coingecko.com/api/v3",
  timeout: 15000,
});

const memoryCache = new Map();
const inFlight = new Map();
const STORAGE_PREFIX = "cg-cache:";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function cacheKey(path, params) {
  const query = new URLSearchParams(
    Object.entries(params || {})
      .filter(([, v]) => v !== undefined && v !== null)
      .sort(([a], [b]) => a.localeCompare(b))
  ).toString();
  return query ? `${path}?${query}` : path;
}

function readCache(key) {
  if (memoryCache.has(key)) return memoryCache.get(key);
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
    if (raw) {
      const entry = JSON.parse(raw);
      memoryCache.set(key, entry);
      return entry;
    }
  } catch {
    /* storage unavailable or full: memory cache still works */
  }
  return null;
}

function writeCache(key, data) {
  const entry = { data, time: Date.now() };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    /* ignore quota errors */
  }
}

function isRetryable(error) {
  const status = error?.response?.status;
  return !status || status === 429 || status >= 500;
}

async function requestWithRetry(path, params, retries) {
  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      const { data } = await http.get(path, { params });
      return data;
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      const retryAfter = Number(error?.response?.headers?.["retry-after"]);
      const wait = retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** attempt;
      await sleep(Math.min(wait, 8000));
      attempt += 1;
    }
  }
}

/**
 * GET a CoinGecko endpoint.
 * @param {string} path   e.g. "/coins/markets"
 * @param {object} params query params
 * @param {{ttl?: number, force?: boolean, retries?: number}} options
 *        ttl in ms (default 60s). force skips a fresh cache hit.
 */
export async function cgGet(path, params = {}, options = {}) {
  const { ttl = 60_000, force = false, retries = 2 } = options;
  const key = cacheKey(path, params);
  const cached = readCache(key);

  if (!force && cached && Date.now() - cached.time < ttl) {
    return { data: cached.data, updatedAt: cached.time, fromCache: true };
  }

  if (inFlight.has(key)) return inFlight.get(key);

  const promise = requestWithRetry(path, params, retries)
    .then((data) => {
      writeCache(key, data);
      return { data, updatedAt: Date.now(), fromCache: false };
    })
    .catch((error) => {
      if (cached) {
        return {
          data: cached.data,
          updatedAt: cached.time,
          fromCache: true,
          stale: true,
        };
      }
      throw error;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}

export function describeError(error) {
  const status = error?.response?.status;
  if (status === 429)
    return "CoinGecko is limiting requests right now. Wait a minute, then try again.";
  if (status === 404) return "That coin doesn't exist on CoinGecko.";
  if (!status) return "Can't reach CoinGecko. Check your connection and try again.";
  return `CoinGecko returned an error (${status}). Try again in a moment.`;
}

export function __clearCacheForTests() {
  memoryCache.clear();
  inFlight.clear();
}
