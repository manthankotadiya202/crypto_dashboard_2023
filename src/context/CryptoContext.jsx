import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";
import { CURRENCIES } from "../utils/format";

const CryptoCtx = createContext(null);

export function CryptoProvider({ children }) {
  const [storedCurrency, setCurrency] = useLocalStorage("cd:currency", "CAD");
  const currency = CURRENCIES.some((c) => c.code === storedCurrency)
    ? storedCurrency
    : "CAD";
  const [watchlist, setWatchlist] = useLocalStorage("cd:watchlist", []);
  const [search, setSearch] = useState("");

  const isWatched = useCallback((id) => watchlist.includes(id), [watchlist]);
  const toggleWatch = useCallback(
    (id) =>
      setWatchlist(
        watchlist.includes(id)
          ? watchlist.filter((w) => w !== id)
          : [...watchlist, id]
      ),
    [watchlist, setWatchlist]
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      search,
      setSearch,
      watchlist,
      isWatched,
      toggleWatch,
    }),
    [currency, setCurrency, search, watchlist, isWatched, toggleWatch]
  );

  return <CryptoCtx.Provider value={value}>{children}</CryptoCtx.Provider>;
}

export function useCrypto() {
  const ctx = useContext(CryptoCtx);
  if (!ctx) throw new Error("useCrypto must be used inside <CryptoProvider>");
  return ctx;
}
