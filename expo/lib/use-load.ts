import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

export interface Loaded<T> {
  data: T | null;
  state: "loading" | "ready" | "error";
  refreshing: boolean;
  reload: () => void;
  setData: (next: T) => void;
}

/** Runs `load` when `key` changes and again when the screen regains focus; keeps the last data while it reloads. */
export function useLoad<T>(load: () => Promise<T>, key: string, enabled = true): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [state, setState] = useState<Loaded<T>["state"]>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const loader = useRef(load);
  loader.current = load;
  const run = useRef(0);

  const fetchNow = useCallback((manual: boolean) => {
    const id = ++run.current;
    if (manual) setRefreshing(true);
    loader
      .current()
      .then((result) => {
        if (id !== run.current) return;
        setData(result);
        setState("ready");
      })
      .catch(() => {
        if (id !== run.current) return;
        setState((current) => (current === "ready" ? "ready" : "error"));
      })
      .finally(() => {
        if (id === run.current) setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    setState("loading");
    setData(null);
    fetchNow(false);
  }, [key, enabled, fetchNow]);

  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (enabled) fetchNow(false);
    }, [enabled, fetchNow]),
  );

  const reload = useCallback(() => {
    setState((current) => (current === "error" ? "loading" : current));
    fetchNow(true);
  }, [fetchNow]);

  return { data, state, refreshing, reload, setData };
}