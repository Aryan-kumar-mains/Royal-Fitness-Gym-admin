"use client";

import { useCallback, useMemo } from "react";
import { usePersistentJson } from "./usePersistentJson";

/**
 * Keeps the settings-icon column choices per view, remembered across visits.
 * Ordering always follows the column definitions, not the click order.
 */
export function useColumnVisibility(storageKey, columns, defaultVisible) {
  const [stored, store] = usePersistentJson(storageKey);

  const visibleIds = useMemo(() => {
    if (!Array.isArray(stored) || stored.length === 0) return defaultVisible;
    const known = new Set(columns.map((column) => column.id));
    const kept = stored.filter((id) => known.has(id));
    return kept.length > 0 ? kept : defaultVisible;
  }, [stored, columns, defaultVisible]);

  const toggle = useCallback(
    (id) => {
      const column = columns.find((item) => item.id === id);
      if (column?.locked) return;
      store(
        visibleIds.includes(id)
          ? visibleIds.filter((item) => item !== id)
          : [...visibleIds, id],
      );
    },
    [columns, visibleIds, store],
  );

  const reset = useCallback(() => store(defaultVisible), [store, defaultVisible]);

  const showAll = useCallback(
    () => store(columns.map((column) => column.id)),
    [store, columns],
  );

  const visibleColumns = useMemo(() => {
    const selected = new Set(visibleIds);
    const ordered = columns.filter(
      (column) => selected.has(column.id) || column.locked,
    );
    return ordered.length > 0 ? ordered : columns.slice(0, 1);
  }, [columns, visibleIds]);

  return { visibleIds, visibleColumns, toggle, reset, showAll };
}
