import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  IconButton,
  Pagination,
  Paper,
  Skeleton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import useApi from "../hooks/useApi";
import useDebounce from "../hooks/useDebounce";
import { fetchMarkets } from "../api/endpoints";
import { useCrypto } from "../context/CryptoContext";
import { formatCompactCurrency, formatPrice, timeAgo } from "../utils/format";
import Change from "./Change";
import Sparkline from "./Sparkline";
import WatchStar from "./WatchStar";

const PAGE_SIZE = 20;

const COLUMNS = [
  { id: "market_cap_rank", label: "#", align: "left", sortable: true },
  { id: "name", label: "Coin", align: "left", sortable: true },
  { id: "current_price", label: "Price", align: "right", sortable: true },
  { id: "price_change_percentage_1h_in_currency", label: "1h", align: "right", sortable: true, hide: "md" },
  { id: "price_change_percentage_24h_in_currency", label: "24h", align: "right", sortable: true },
  { id: "price_change_percentage_7d_in_currency", label: "7d", align: "right", sortable: true, hide: "sm" },
  { id: "total_volume", label: "24h volume", align: "right", sortable: true, hide: "lg" },
  { id: "market_cap", label: "Market cap", align: "right", sortable: true, hide: "sm" },
  { id: "sparkline", label: "Last 7 days", align: "right", sortable: false, hide: "md" },
];

const hideBelow = (bp) => (bp ? { display: { xs: "none", [bp]: "table-cell" } } : {});

/** Sort comparator that keeps missing values at the bottom in both directions. */
function compare(a, b, key, dir) {
  const va = a[key];
  const vb = b[key];
  const missingA = va === null || va === undefined;
  const missingB = vb === null || vb === undefined;
  if (missingA || missingB) return missingA === missingB ? 0 : missingA ? 1 : -1;
  const result = typeof va === "string" ? va.localeCompare(vb) : va - vb;
  return dir === "asc" ? result : -result;
}

function SkeletonRows() {
  return Array.from({ length: 10 }).map((_, i) => (
    <TableRow key={i}>
      {COLUMNS.map((c) => (
        <TableCell key={c.id} sx={hideBelow(c.hide)}>
          <Skeleton />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export default function CoinsTable() {
  const navigate = useNavigate();
  const { currency, search, watchlist } = useCrypto();
  const term = useDebounce(search.trim().toLowerCase(), 200);
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ by: "market_cap_rank", dir: "asc" });
  const [, setNow] = useState(Date.now());

  const { data, loading, refreshing, error, updatedAt, stale, refresh } = useApi(
    (opts) => fetchMarkets(currency, opts),
    [currency],
    { refreshInterval: 60_000 }
  );

  // Re-render every 15s so "Updated x ago" stays honest.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => setPage(1), [term, tab, sort, currency]);

  const rows = useMemo(() => {
    let list = Array.isArray(data) ? data : [];
    if (tab === "watchlist") list = list.filter((c) => watchlist.includes(c.id));
    if (term) {
      list = list.filter(
        (c) => c.name?.toLowerCase().includes(term) || c.symbol?.toLowerCase().includes(term)
      );
    }
    return [...list].sort((a, b) => compare(a, b, sort.by, sort.dir));
  }, [data, tab, watchlist, term, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onSort = (id) =>
    setSort((s) =>
      s.by === id
        ? { by: id, dir: s.dir === "asc" ? "desc" : "asc" }
        : { by: id, dir: id === "name" || id === "market_cap_rank" ? "asc" : "desc" }
    );

  const emptyMessage =
    tab === "watchlist" && !watchlist.length
      ? "Your watchlist is empty. Select the star next to any coin to follow it here."
      : term
      ? `No coins in the top 100 match “${search.trim()}”.`
      : "No coins to show.";

  return (
    <Box component="section" aria-labelledby="prices-heading" sx={{ maxWidth: 1280, mx: "auto", px: { xs: 1.5, sm: 3 }, mt: 4 }}>
      <Box sx={{ display: "flex", alignItems: "flex-end", flexWrap: "wrap", gap: 2, mb: 1 }}>
        <Box sx={{ mr: "auto" }}>
          <Typography id="prices-heading" variant="h4" component="h1">
            Top 100 by market cap
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {updatedAt ? `Updated ${timeAgo(updatedAt)}` : "Loading prices"}
            {stale && ". Showing saved prices because CoinGecko didn't respond."}
          </Typography>
        </Box>
        <Tooltip title="Refresh prices">
          <span>
            <IconButton aria-label="Refresh prices" onClick={refresh} disabled={refreshing || loading}>
              <RefreshIcon
                sx={{
                  animation: refreshing ? "spin 1s linear infinite" : "none",
                  "@keyframes spin": { to: { transform: "rotate(360deg)" } },
                }}
              />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 1 }} aria-label="Coin list">
        <Tab value="all" label="All coins" />
        <Tab value="watchlist" label={`Watchlist (${watchlist.length})`} />
      </Tabs>

      {error && !data ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ mb: 2 }}>{error}</Typography>
          <Button variant="contained" onClick={refresh}>
            Try again
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table
            size="small"
            aria-label="Cryptocurrency prices"
            sx={{ "& th, & td": { px: { xs: 0.75, sm: 2 } }, "& td:first-of-type, & th:first-of-type": { pl: { xs: 0.5, sm: 2 } } }}
          >
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell
                    key={col.id}
                    align={col.align}
                    sortDirection={sort.by === col.id ? sort.dir : false}
                    sx={{ py: 1.5, ...hideBelow(col.hide) }}
                  >
                    {col.sortable ? (
                      <TableSortLabel
                        active={sort.by === col.id}
                        direction={sort.by === col.id ? sort.dir : "asc"}
                        onClick={() => onSort(col.id)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && !data ? (
                <SkeletonRows />
              ) : visible.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} sx={{ py: 6, textAlign: "center", color: "text.secondary" }}>
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                visible.map((coin) => (
                  <TableRow
                    key={coin.id}
                    hover
                    tabIndex={0}
                    onClick={() => navigate(`/coins/${coin.id}`)}
                    onKeyDown={(e) => e.key === "Enter" && navigate(`/coins/${coin.id}`)}
                    sx={{ cursor: "pointer", "& td": { py: 1 } }}
                  >
                    <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <WatchStar id={coin.id} name={coin.name} />
                        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                          {coin.market_cap_rank ?? "—"}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 } }}>
                        <Box component="img" src={coin.image} alt="" loading="lazy" sx={{ width: { xs: 22, sm: 28 }, height: { xs: 22, sm: 28 } }} />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 600, lineHeight: 1.2 }} noWrap>
                            {coin.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ textTransform: "uppercase", lineHeight: 1.2 }}>
                            {coin.symbol}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatPrice(coin.current_price, currency)}
                    </TableCell>
                    <TableCell align="right" sx={hideBelow("md")}>
                      <Change value={coin.price_change_percentage_1h_in_currency} />
                    </TableCell>
                    <TableCell align="right">
                      <Change value={coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h} />
                    </TableCell>
                    <TableCell align="right" sx={hideBelow("sm")}>
                      <Change value={coin.price_change_percentage_7d_in_currency} />
                    </TableCell>
                    <TableCell align="right" sx={hideBelow("lg")}>
                      {formatCompactCurrency(coin.total_volume, currency)}
                    </TableCell>
                    <TableCell align="right" sx={hideBelow("sm")}>
                      {formatCompactCurrency(coin.market_cap, currency)}
                    </TableCell>
                    <TableCell align="right" sx={hideBelow("md")}>
                      <Sparkline
                        data={coin.sparkline_in_7d?.price}
                        label={`${coin.name} price over the last 7 days`}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {pageCount > 1 && (
        <Pagination
          count={pageCount}
          page={page}
          onChange={(_, v) => {
            setPage(v);
            document.getElementById("prices-heading")?.scrollIntoView({ behavior: "smooth" });
          }}
          color="primary"
          sx={{ display: "flex", justifyContent: "center", py: 3 }}
        />
      )}
    </Box>
  );
}
