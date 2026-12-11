import React, { useEffect, useState } from "react";
import { Box, IconButton, InputAdornment, Paper, TextField, Tooltip, Typography } from "@mui/material";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { formatPrice } from "../utils/format";

const clean = (v) => v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
const trim = (n, digits) => (Number.isFinite(n) ? String(+n.toFixed(digits)) : "");

/** Two-way converter between a coin and the selected fiat currency. */
export default function Converter({ symbol, price, currency }) {
  const [coinAmount, setCoinAmount] = useState("1");
  const [fiatAmount, setFiatAmount] = useState("");
  const [fiatFirst, setFiatFirst] = useState(false);
  const [lastEdited, setLastEdited] = useState("coin");

  // Keep the other side in sync when the price or currency changes.
  useEffect(() => {
    if (!price) return;
    if (lastEdited === "coin") setFiatAmount(trim(parseFloat(coinAmount) * price, 2));
    else setCoinAmount(trim(parseFloat(fiatAmount) / price, 8));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price, currency]);

  const onCoin = (v) => {
    const c = clean(v);
    setLastEdited("coin");
    setCoinAmount(c);
    setFiatAmount(c === "" ? "" : trim(parseFloat(c) * price, 2));
  };
  const onFiat = (v) => {
    const c = clean(v);
    setLastEdited("fiat");
    setFiatAmount(c);
    setCoinAmount(c === "" ? "" : trim(parseFloat(c) / price, 8));
  };

  const coinField = (
    <TextField
      key="coin"
      label={`Amount in ${symbol.toUpperCase()}`}
      value={coinAmount}
      onChange={(e) => onCoin(e.target.value)}
      inputProps={{ inputMode: "decimal" }}
      InputProps={{ endAdornment: <InputAdornment position="end">{symbol.toUpperCase()}</InputAdornment> }}
      fullWidth
    />
  );
  const fiatField = (
    <TextField
      key="fiat"
      label={`Amount in ${currency}`}
      value={fiatAmount}
      onChange={(e) => onFiat(e.target.value)}
      inputProps={{ inputMode: "decimal" }}
      InputProps={{ endAdornment: <InputAdornment position="end">{currency}</InputAdornment> }}
      fullWidth
    />
  );

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        Convert
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, alignItems: "center" }}>
        {fiatFirst ? fiatField : coinField}
        <Tooltip title="Swap">
          <IconButton aria-label="Swap converter fields" onClick={() => setFiatFirst((f) => !f)}>
            <SwapVertIcon />
          </IconButton>
        </Tooltip>
        {fiatFirst ? coinField : fiatField}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
        1 {symbol.toUpperCase()} = {formatPrice(price, currency)}
      </Typography>
    </Paper>
  );
}
