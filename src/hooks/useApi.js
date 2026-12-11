import { useCallback, useEffect, useRef, useState } from "react";
import { describeError } from "../api/client";

/**
 * Runs an async loader built on cgGet and tracks its state.
 *
 * @param {(opts: {force?: boolean}) => Promise<{data, updatedAt, stale?}>} loader
 * @param {any[]} deps   re-run when these change
 * @param {{refreshInterval?: number, enabled?: boolean}} options
 *        refreshInterval polls in the background (paused while the tab is hidden)
 */
export default function useApi(loader, deps, options = {}) {
  const { refreshInterval = 0, enabled = true } = options;
  const [state, setState] = useState({
    data: undefined,
    error: null,
    loading: enabled,
    refreshing: false,
    updatedAt: null,
    stale: false,
  });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const requestId = useRef(0);

  const run = useCallback(async ({ force = false, background = false } = {}) => {
    const id = ++requestId.current;
    setState((s) => ({
      ...s,
      loading: background ? s.loading : s.data === undefined || !background,
      refreshing: background,
      error: background ? s.error : null,
    }));
    try {
      const res = await loaderRef.current({ force });
      if (id !== requestId.current) return;
      setState({
        data: res.data,
        error: null,
        loading: false,
        refreshing: false,
        updatedAt: res.updatedAt,
        stale: Boolean(res.stale),
      });
    } catch (error) {
      if (id !== requestId.current) return;
      // eslint-disable-next-line no-console
      console.error(error);
      setState((s) => ({
        ...s,
        loading: false,
        refreshing: false,
        error: background && s.data !== undefined ? s.error : describeError(error),
      }));
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    setState((s) => ({ ...s, data: undefined }));
    run();
    return () => {
      requestId.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, run, ...deps]);

  useEffect(() => {
    if (!enabled || !refreshInterval) return undefined;
    const tick = () => {
      if (document.visibilityState === "visible") {
        run({ force: true, background: true });
      }
    };
    const timer = setInterval(tick, refreshInterval);
    return () => clearInterval(timer);
  }, [enabled, refreshInterval, run]);

  const refresh = useCallback(
    () => run({ force: true, background: true }),
    [run]
  );

  return { ...state, refresh };
}
