"use client";

import { useSyncExternalStore } from "react";

/** A small localStorage value that React components can subscribe to. */
function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedValue = fallback;

  const get = (): T => {
    const raw = window.localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        cachedValue = fallback;
      }
    }
    return cachedValue;
  };

  const set = (value: T) => {
    window.localStorage.setItem(key, JSON.stringify(value));
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };

  const useValue = () => useSyncExternalStore(subscribe, get, () => fallback);

  return { get, set, useValue };
}

export type HistoryEntry = { id: string; step: number; total: number; done: boolean; at: number };

export const historyStore = createStore<HistoryEntry[]>("history", []);
export const adultStore = createStore<boolean>("adult", false);

export function recordHistory(entry: HistoryEntry) {
  const rest = historyStore.get().filter((item) => item.id !== entry.id);
  historyStore.set([entry, ...rest].slice(0, 30));
}
