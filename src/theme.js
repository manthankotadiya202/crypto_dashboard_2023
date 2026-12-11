import { createTheme } from "@mui/material/styles";

export const palette = {
  night: "#0F141B",
  panel: "#151C25",
  rule: "#243040",
  text: "#E6EAF0",
  muted: "#8A96A8",
  gold: "#F5B700",
  up: "#22C38E",
  down: "#F2555A",
};

export const trendColor = (trend) =>
  trend === "up" ? palette.up : trend === "down" ? palette.down : palette.muted;

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: palette.gold, contrastText: palette.night },
    success: { main: palette.up },
    error: { main: palette.down },
    background: { default: palette.night, paper: palette.panel },
    text: { primary: palette.text, secondary: palette.muted },
    divider: palette.rule,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Figtree", system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontFamily: '"Sora", sans-serif', fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontFamily: '"Sora", sans-serif', fontWeight: 700, letterSpacing: "-0.02em" },
    h3: { fontFamily: '"Sora", sans-serif', fontWeight: 600, letterSpacing: "-0.01em" },
    h4: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontVariantNumeric: "tabular-nums" },
        a: { color: palette.gold },
        "*:focus-visible": {
          outline: `2px solid ${palette.gold}`,
          outlineOffset: 2,
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: palette.rule },
        head: { color: palette.muted, fontWeight: 600, whiteSpace: "nowrap" },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { fontSize: 13, backgroundColor: "#222B36" } },
    },
  },
});

export default theme;
