import { cgGet, describeError, __clearCacheForTests } from "./client";

jest.mock("axios", () => {
  const get = jest.fn();
  return { create: () => ({ get }), __get: get };
});

const axios = require("axios");
const mockGet = axios.__get;

beforeEach(() => {
  __clearCacheForTests();
  sessionStorage.clear();
  mockGet.mockReset();
  jest.useRealTimers();
});

it("serves a fresh cache hit without a second request", async () => {
  mockGet.mockResolvedValue({ data: { a: 1 } });
  await cgGet("/x", { q: 1 });
  const second = await cgGet("/x", { q: 1 });
  expect(mockGet).toHaveBeenCalledTimes(1);
  expect(second.fromCache).toBe(true);
  expect(second.data).toEqual({ a: 1 });
});

it("de-duplicates concurrent identical requests", async () => {
  mockGet.mockResolvedValue({ data: [1] });
  await Promise.all([cgGet("/y"), cgGet("/y"), cgGet("/y")]);
  expect(mockGet).toHaveBeenCalledTimes(1);
});

it("retries a 429 and then succeeds", async () => {
  mockGet
    .mockRejectedValueOnce({ response: { status: 429, headers: { "retry-after": "0" } } })
    .mockResolvedValueOnce({ data: "ok" });
  const res = await cgGet("/z", {}, { retries: 1 });
  expect(res.data).toBe("ok");
  expect(mockGet).toHaveBeenCalledTimes(2);
}, 10000);

it("falls back to stale data when a forced refresh fails", async () => {
  mockGet.mockResolvedValueOnce({ data: "old" });
  await cgGet("/s");
  mockGet.mockRejectedValueOnce({ response: { status: 404 } });
  const res = await cgGet("/s", {}, { force: true });
  expect(res.data).toBe("old");
  expect(res.stale).toBe(true);
});

it("does not retry a 404", async () => {
  mockGet.mockRejectedValue({ response: { status: 404 } });
  await expect(cgGet("/missing", {}, { retries: 3 })).rejects.toBeTruthy();
  expect(mockGet).toHaveBeenCalledTimes(1);
});

it("describes errors in plain language", () => {
  expect(describeError({ response: { status: 429 } })).toMatch(/limiting requests/);
  expect(describeError({})).toMatch(/Can't reach CoinGecko/);
});
