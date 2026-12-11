import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Skeleton, Typography } from "@mui/material";
import useApi from "../hooks/useApi";
import { fetchMostTraded } from "../api/endpoints";
import { useCrypto } from "../context/CryptoContext";
import { formatPrice } from "../utils/format";
import { palette } from "../theme";
import Change from "./Change";

function TickerItem({ coin, currency, hidden }) {
  return (
    <Box
      component={RouterLink}
      to={`/coins/${coin.id}`}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.25,
        px: 3,
        py: 2,
        color: "text.primary",
        textDecoration: "none",
        borderRight: `1px solid ${palette.rule}`,
        "&:hover .sym": { color: "primary.main" },
      }}
    >
      <img src={coin.image} alt="" width={28} height={28} loading="lazy" />
      <Box>
        <Typography className="sym" sx={{ fontWeight: 700, textTransform: "uppercase", lineHeight: 1.2 }}>
          {coin.symbol}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.2 }}>
          {formatPrice(coin.current_price, currency)}
        </Typography>
      </Box>
      <Change value={coin.price_change_percentage_24h} sx={{ fontSize: 14 }} />
    </Box>
  );
}

/**
 * Continuously scrolling tape of the most-traded coins. Pauses on hover and
 * keyboard focus; stands still for people who prefer reduced motion.
 */
export default function TickerTape() {
  const { currency } = useCrypto();
  const { data, loading } = useApi(
    (opts) => fetchMostTraded(currency, opts),
    [currency],
    { refreshInterval: 120_000 }
  );
  const coins = Array.isArray(data) ? data : [];

  return (
    <Box
      component="section"
      aria-label="Most traded coins in the last 24 hours"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        maskImage: "linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)",
        "&:hover .track, &:focus-within .track": { animationPlayState: "paused" },
        "@media (prefers-reduced-motion: reduce)": { overflowX: "auto" },
      }}
    >
      {loading && !coins.length ? (
        <Box sx={{ display: "flex", gap: 3, px: 3, py: 2 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" width={160} height={40} />
          ))}
        </Box>
      ) : (
        <Box
          className="track"
          sx={{
            display: "flex",
            width: "max-content",
            animation: `ticker-scroll ${Math.max(30, coins.length * 4)}s linear infinite`,
          }}
        >
          {[...coins, ...coins].map((coin, i) => (
            <TickerItem
              key={`${coin.id}-${i}`}
              coin={coin}
              currency={currency}
              hidden={i >= coins.length}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
