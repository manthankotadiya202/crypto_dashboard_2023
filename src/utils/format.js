export const CURRENCIES = [
  { code: "USD", label: "US dollar" },
  { code: "CAD", label: "Canadian dollar" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "British pound" },
  { code: "INR", label: "Indian rupee" },
];

const isNum = (n) => typeof n === "number" && Number.isFinite(n);

/**
 * Price formatting that adapts precision to magnitude, so $68,421.12 and
 * $0.00001234 both read correctly.
 */
export function formatPrice(value, currency = "USD") {
  if (!isNum(value)) return "—";
  const abs = Math.abs(value);
  let maximumFractionDigits = 2;
  if (abs > 0 && abs < 1) {
    maximumFractionDigits = Math.min(
      10,
      Math.max(4, 3 - Math.floor(Math.log10(abs)))
    );
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: abs >= 1 ? 2 : 0,
    maximumFractionDigits,
  }).format(value);
}

/** $1.23T, $456.7B, $12.3M */
export function formatCompactCurrency(value, currency = "USD") {
  if (!isNum(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactNumber(value) {
  if (!isNum(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value, maximumFractionDigits = 0) {
  if (!isNum(value)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

/** +2.35% / -1.20% */
export function formatPercent(value, digits = 2) {
  if (!isNum(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function trendOf(value) {
  if (!isNum(value) || value === 0) return "flat";
  return value > 0 ? "up" : "down";
}

export function timeAgo(timestamp, now = Date.now()) {
  if (!timestamp) return "";
  const s = Math.max(0, Math.round((now - timestamp) / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  return `${Math.round(m / 60)} h ago`;
}

/** Strip a CoinGecko HTML description to its first sentence or two. */
export function firstSentences(text, count = 2) {
  if (!text) return "";
  const parts = text.split(/(?<=\.)\s+/);
  return parts.slice(0, count).join(" ");
}
