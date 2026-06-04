"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const PREFIX = "snaphub:";
const DEBOUNCE_MS = 400;

export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, (updater: T | ((prev: T) => T)) => void] {
  const [value, setValueInner] = useState<T>(initialValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const storageKey = PREFIX + key;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null) setValueInner(JSON.parse(raw) as T);
    } catch {
      // parse failure or localStorage unavailable — stay with initialValue
    }
  }, [storageKey]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValueInner((prev) => {
        const next =
          typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          try {
            localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // quota exceeded or private browsing
          }
        }, DEBOUNCE_MS);
        return next;
      });
    },
    [storageKey]
  );

  return [value, setValue];
}
