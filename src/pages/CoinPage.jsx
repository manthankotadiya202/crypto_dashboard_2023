import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Link,
  Paper,
  Skeleton,
  Typography,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import useApi from "../hooks/useApi";
import { fetchCoin } from "../api/endpoints";
import { useCrypto } from "../context/CryptoContext";
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatPercent,
  formatPrice,
} from "../utils/format";
import Change from "../components/Change";
import WatchStar from "../components/WatchStar";
import PriceChart from "../components/PriceChart";
import Converter from "../components/Converter";

function Stat({ label, value, hint }) {
  return (
    <Box sx={{ py: 1.5, borderBottom: 1, borderColor: "divider", display: "flex", justifyContent: "space-between", gap: 2 }}>
      <Typography color="text.secondary">{label}</Typography>
      <Box sx={{ textAlign: "right" }}>
        <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
        {hint && (
          <Typography variant="body2" color="text.secondary">
            {hint}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

/** Where today's price sits between the 24h low and high. */
function RangeBar({ low, high, current, currency }) {
  if (![low, high, current].every(Number.isFinite) || high <= low) return null;
  const pct = Math.min(100, Math.max(0, ((current - low) / (high - low)) * 100));
  return (
    <Box sx={{ mt: 2 }}>
      <LinearProgress
        variant="determinate"
        value={pct}
        aria-label="Current price within 24 hour range"
        sx={{ height: 6, borderRadius: 3 }}
      />
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.75 }}>
        <Typography variant="body2" color="text.secondary">
          24h low {formatPrice(low, currency)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          24h high {formatPrice(high, currency)}
        </Typography>
      </Box>
    </Box>
  );
}

function About({ html }) {
  const [expanded, setExpanded] = useState(false);
  const safe = useMemo(
    () =>
      DOMPurify.sanitize(html || "", {
        ALLOWED_TAGS: ["a", "b", "strong", "i", "em", "p", "br"],
        ALLOWED_ATTR: ["href"],
      }).replace(/<a /g, '<a target="_blank" rel="noreferrer noopener" '),
    [html]
  );
  if (!safe.trim()) return null;
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
        About
      </Typography>
      <Box
        sx={{
          color: "text.secondary",
          lineHeight: 1.7,
          maxWidth: "72ch",
          whiteSpace: "pre-line",
          ...(expanded ? {} : { display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden" }),
        }}
        dangerouslySetInnerHTML={{ __html: safe }}
      />
      {safe.length > 500 && (
        <Button size="small" onClick={() => setExpanded((e) => !e)} sx={{ mt: 1, px: 0 }}>
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </Paper>
  );
}

export default function CoinPage() {
  const { id } = useParams();
  const { currency } = useCrypto();
  const cur = currency.toLowerCase();
  const { data: coin, loading, error, refresh } = useApi(
    (opts) => fetchCoin(id, opts),
    [id],
    { refreshInterval: 60_000 }
  );

  useEffect(() => {
    if (coin?.name) document.title = `${coin.name} price: Crypto Dashboard`;
  }, [coin?.name]);

  if (error && !coin) {
    return (
      <Box sx={{ maxWidth: 720, mx: "auto", py: 10, px: 2, textAlign: "center" }}>
        <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
          Couldn't load this coin
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {error}
        </Typography>
        <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
          <Button variant="contained" onClick={refresh}>
            Try again
          </Button>
          <Button component={RouterLink} to="/">
            Back to prices
          </Button>
        </Box>
      </Box>
    );
  }

  const md = coin?.market_data;
  const price = md?.current_price?.[cur];
  const ath = md?.ath?.[cur];
  const supplyPct =
    md?.circulating_supply && md?.max_supply ? (md.circulating_supply / md.max_supply) * 100 : null;
  const homepage = coin?.links?.homepage?.find(Boolean);

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 3 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="text.secondary">
          Prices
        </Link>
        <Typography color="text.primary">{coin?.name || id}</Typography>
      </Breadcrumbs>

      {/* Price header */}
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 3 }}>
        {loading && !coin ? (
          <Skeleton variant="circular" width={56} height={56} />
        ) : (
          <img src={coin?.image?.large} alt="" width={56} height={56} />
        )}
        <Box sx={{ mr: "auto" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h4" component="h1">
              {coin?.name || <Skeleton width={160} />}
            </Typography>
            {coin && (
              <>
                <Chip size="small" label={coin.symbol?.toUpperCase()} />
                {coin.market_cap_rank && (
                  <Chip size="small" variant="outlined" label={`Rank #${coin.market_cap_rank}`} />
                )}
                <WatchStar id={coin.id} name={coin.name} size="medium" />
              </>
            )}
          </Box>
          {homepage && (
            <Link href={homepage} target="_blank" rel="noreferrer" variant="body2" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
              {new URL(homepage).hostname.replace(/^www\./, "")}
              <OpenInNewIcon sx={{ fontSize: 14 }} />
            </Link>
          )}
        </Box>
        <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
          <Typography
            sx={{ fontFamily: '"Sora", sans-serif', fontWeight: 700, fontSize: { xs: 34, md: 44 }, lineHeight: 1.1 }}
          >
            {coin ? formatPrice(price, currency) : <Skeleton width={220} />}
          </Typography>
          {coin && <Change value={md?.price_change_percentage_24h_in_currency?.[cur]} size={18} />}
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <PriceChart coinId={id} currency={currency} />
          {coin && <About html={coin.description?.en} />}
        </Grid>

        <Grid item xs={12} lg={4} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {coin && Number.isFinite(price) && (
            <Converter symbol={coin.symbol || ""} price={price} currency={currency} />
          )}
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="h6" component="h2">
              Market stats
            </Typography>
            {!coin ? (
              Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} height={44} />)
            ) : (
              <>
                <RangeBar low={md?.low_24h?.[cur]} high={md?.high_24h?.[cur]} current={price} currency={currency} />
                <Stat label="Market cap" value={formatCompactCurrency(md?.market_cap?.[cur], currency)} />
                <Stat
                  label="Fully diluted value"
                  value={formatCompactCurrency(md?.fully_diluted_valuation?.[cur], currency)}
                />
                <Stat label="24h volume" value={formatCompactCurrency(md?.total_volume?.[cur], currency)} />
                <Stat
                  label="All-time high"
                  value={formatPrice(ath, currency)}
                  hint={
                    Number.isFinite(md?.ath_change_percentage?.[cur])
                      ? `${formatPercent(md.ath_change_percentage[cur], 1)} from ATH`
                      : null
                  }
                />
                <Stat label="7d change" value={<Change value={md?.price_change_percentage_7d_in_currency?.[cur]} />} />
                <Stat label="30d change" value={<Change value={md?.price_change_percentage_30d_in_currency?.[cur]} />} />
                <Stat label="1y change" value={<Change value={md?.price_change_percentage_1y_in_currency?.[cur]} />} />
                <Stat
                  label="Circulating supply"
                  value={`${formatCompactNumber(md?.circulating_supply)} ${coin.symbol?.toUpperCase() || ""}`}
                  hint={
                    supplyPct !== null
                      ? `${supplyPct.toFixed(1)}% of ${formatCompactNumber(md.max_supply)} max`
                      : "No fixed max supply"
                  }
                />
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
