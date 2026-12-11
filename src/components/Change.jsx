import React from "react";
import { Box } from "@mui/material";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { formatPercent, trendOf } from "../utils/format";
import { trendColor } from "../theme";

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
};

/** Percentage change with colour and an arrow, so the trend is not colour-only. */
export default function Change({ value, sx, size = "inherit" }) {
  const trend = trendOf(value);
  const Icon = trend === "up" ? ArrowDropUpIcon : trend === "down" ? ArrowDropDownIcon : null;
  return (
    <Box
      component="span"
      sx={{
        color: trendColor(trend),
        display: "inline-flex",
        alignItems: "center",
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontSize: size,
        ...sx,
      }}
    >
      {Icon && <Icon fontSize="small" sx={{ mx: -0.5 }} aria-hidden />}
      <span aria-hidden>
        {Number.isFinite(value) ? `${Math.abs(value).toFixed(2)}%` : "—"}
      </span>
      <Box component="span" sx={visuallyHidden}>
        {formatPercent(value)}
      </Box>
    </Box>
  );
}
