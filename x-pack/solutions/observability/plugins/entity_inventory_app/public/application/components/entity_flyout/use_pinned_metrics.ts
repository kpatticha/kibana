/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useCallback, useState } from 'react';

/** Browser-local list of pinned metric unique keys (`<indexName>::<metricName>`). */
const PINNED_METRICS_STORAGE_KEY = 'entityInventory.pinnedMetrics';

const readPinnedMetricKeys = (): string[] => {
  try {
    const stored = window.localStorage.getItem(PINNED_METRICS_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? parsed.filter((key): key is string => typeof key === 'string')
      : [];
  } catch {
    // A quota error, a private window, or a value another build wrote: start from no pins.
    return [];
  }
};

const writePinnedMetricKeys = (keys: readonly string[]) => {
  try {
    window.localStorage.setItem(PINNED_METRICS_STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // Pins stay in memory for this flyout; nothing else depends on the write.
  }
};

export interface PinnedMetricsState {
  /** Pin order, most recently pinned first; the grid sorts these metrics to the front. */
  pinnedMetricKeys: readonly string[];
  isPinned: (metricUniqueKey: string) => boolean;
  togglePin: (metricUniqueKey: string) => void;
}

/**
 * The metrics the user pinned, kept in `localStorage` so the next flyout opens with them first.
 * POC scope: one list for every entity, not one per entity or per source.
 */
export const usePinnedMetrics = (): PinnedMetricsState => {
  const [pinnedMetricKeys, setPinnedMetricKeys] = useState<readonly string[]>(readPinnedMetricKeys);

  const isPinned = useCallback(
    (metricUniqueKey: string) => pinnedMetricKeys.includes(metricUniqueKey),
    [pinnedMetricKeys]
  );

  const togglePin = useCallback((metricUniqueKey: string) => {
    setPinnedMetricKeys((previous) => {
      const next = previous.includes(metricUniqueKey)
        ? previous.filter((key) => key !== metricUniqueKey)
        : [metricUniqueKey, ...previous];
      writePinnedMetricKeys(next);
      return next;
    });
  }, []);

  return { pinnedMetricKeys, isPinned, togglePin };
};
