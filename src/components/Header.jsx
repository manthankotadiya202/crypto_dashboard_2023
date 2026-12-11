import React, { useEffect, useRef } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  AppBar,
  Box,
  InputAdornment,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useCrypto } from "../context/CryptoContext";
import { CURRENCIES } from "../utils/format";
import { palette } from "../theme";

export default function Header() {
  const { currency, setCurrency, search, setSearch } = useCrypto();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const inputRef = useRef(null);

  // Press "/" anywhere on the home page to jump to search.
  useEffect(() => {
    if (!isHome) return undefined;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isHome]);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(15,20,27,0.85)",
        backdropFilter: "blur(10px)",
        borderBottom: `1px solid ${palette.rule}`,
      }}
    >
      <Toolbar sx={{ gap: 2, maxWidth: 1280, width: "100%", mx: "auto" }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          aria-label="Crypto Dashboard home"
          sx={{
            color: "text.primary",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 1,
            mr: "auto",
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              border: `3px solid ${palette.gold}`,
              boxShadow: `inset 0 0 0 3px ${palette.night}, inset 0 0 0 8px ${palette.gold}`,
            }}
          />
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            Crypto Dashboard
          </Box>
        </Typography>

        {isHome && (
          <TextField
            inputRef={inputRef}
            size="small"
            placeholder="Search coins"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            inputProps={{ "aria-label": "Search coins" }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Box
                    component="kbd"
                    sx={{
                      display: { xs: "none", md: "inline-block" },
                      px: 0.75,
                      border: `1px solid ${palette.rule}`,
                      borderRadius: 1,
                      fontSize: 12,
                      color: "text.secondary",
                      fontFamily: "inherit",
                    }}
                  >
                    /
                  </Box>
                </InputAdornment>
              ),
            }}
            sx={{ flex: { xs: 1, sm: "0 0 240px" }, minWidth: 0 }}
          />
        )}

        <TextField
          select
          size="small"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          inputProps={{ "aria-label": "Currency" }}
          sx={{ width: 92, flexShrink: 0 }}
        >
          {CURRENCIES.map((c) => (
            <MenuItem key={c.code} value={c.code}>
              {c.code}
            </MenuItem>
          ))}
        </TextField>
      </Toolbar>
    </AppBar>
  );
}
