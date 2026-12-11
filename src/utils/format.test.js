import {
  formatCompactCurrency,
  formatPercent,
  formatPrice,
  timeAgo,
  trendOf,
} from "./format";

describe("formatPrice", () => {
  it("uses 2 decimals for normal prices", () => {
    expect(formatPrice(68421.123, "USD")).toBe("$68,421.12");
  });
  it("keeps significant digits for tiny prices", () => {
    expect(formatPrice(0.00001234, "USD")).toBe("$0.00001234");
  });
  it("handles missing values", () => {
    expect(formatPrice(null)).toBe("—");
    expect(formatPrice(undefined)).toBe("—");
    expect(formatPrice(NaN)).toBe("—");
  });
  it("respects the currency", () => {
    expect(formatPrice(10, "EUR")).toBe("€10.00");
  });
});

describe("formatCompactCurrency", () => {
  it("abbreviates large numbers", () => {
    expect(formatCompactCurrency(1_234_000_000_000, "USD")).toBe("$1.23T");
    expect(formatCompactCurrency(456_700_000, "USD")).toBe("$456.7M");
  });
});

describe("formatPercent and trendOf", () => {
  it("adds a sign for gains", () => {
    expect(formatPercent(2.345)).toBe("+2.35%");
    expect(formatPercent(-1.2)).toBe("-1.20%");
    expect(formatPercent(null)).toBe("—");
  });
  it("classifies trend", () => {
    expect(trendOf(1)).toBe("up");
    expect(trendOf(-1)).toBe("down");
    expect(trendOf(0)).toBe("flat");
    expect(trendOf(undefined)).toBe("flat");
  });
});

describe("timeAgo", () => {
  it("formats relative times", () => {
    const now = 1_000_000;
    expect(timeAgo(now - 3_000, now)).toBe("just now");
    expect(timeAgo(now - 30_000, now)).toBe("30s ago");
    expect(timeAgo(now - 5 * 60_000, now)).toBe("5 min ago");
  });
});
