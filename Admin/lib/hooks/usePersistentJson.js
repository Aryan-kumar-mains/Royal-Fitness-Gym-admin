"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Reads JSON from localStorage as an external store, so the value is available
 * on the first client render instead of being synced in afterwards.
 */

const listeners = new Set();

/** getSnapshot must return a stable reference, so parsed values are cached per raw string. */
const cache = new Map();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", emit);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", emit);
  };
}

function getSnapshot(key) {
  let raw = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }

  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value;

  let value = null;
  try {
    value = raw ? JSON.parse(raw) : null;
  } catch {
    value = null;
  }

  cache.set(key, { raw, value });
  return value;
}

export function usePersistentJson(key) {
  const stored = useSyncExternalStore(
    subscribe,
    () => getSnapshot(key),
    () => null,
  );

  const store = useCallback(
    (value) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // A full or disabled localStorage shouldn't break the table.
      }
      cache.delete(key);
      emit();
    },
    [key],
  );

  return [stored, store];
}
