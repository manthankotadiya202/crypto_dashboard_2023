import React from "react";
import { Box, Skeleton, Typography } from "@mui/material";
import useApi from "../hooks/useApi";
import { fetchGlobal } from "../api/endpoints";
import { useCrypto } from "../context/CryptoContext";
import { formatCompactCurrency, formatNumber } from "../utils/format";
import Change from "./Change";

function Fact({ label, children }) {
  return (
    <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75, whiteSpace: "nowrap" }}>
      <Typography component="span" variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
        {children}
      </Typography>
    </Box>
  );
}

/** One line of whole-market facts under the header. */
export default function GlobalStats() {
  const { currency } = useCrypto();
  const { data, loading, error } = useApi(
    (opts) => fetchGlobal(opts),
    [],
    { refreshInterval: 300_000 }
  );

  if (error) return null;
  const g = data?.data;
  const cur = currency.toLowerCase();

  return (
    <Box
      sx={{
        borderBottom: 1,
        borderColor: "divider",
        overflowX: "auto",
        scrollbarWidth: "none",
      }}
    >
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          px: 3,
          py: 1,
          display: "flex",
          gap: 3,
          alignItems: "center",
        }}
      >
        {loading || !g ? (
          <Skeleton width={520} height={20} />
        ) : (
          <>
            <Fact label="Market cap">
              {formatCompactCurrency(g.total_market_cap?.[cur], currency)}{" "}
              <Change value={g.market_cap_change_percentage_24h_usd} />
            </Fact>
            <Fact label="24h volume">
              {formatCompactCurrency(g.total_volume?.[cur], currency)}
            </Fact>
            <Fact label="BTC dominance">
              {g.market_cap_percentage?.btc?.toFixed(1)}%
            </Fact>
            <Fact label="ETH dominance">
              {g.market_cap_percentage?.eth?.toFixed(1)}%
            </Fact>
            <Fact label="Coins tracked">
              {formatNumber(g.active_cryptocurrencies)}
            </Fact>
          </>
        )}
      </Box>
    </Box>
  );
}
