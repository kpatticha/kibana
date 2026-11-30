/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import type { InventoryTypeSource, ListProbeDiagnostic } from '@kbn/entity-inventory-plugin/common';

export interface EntityRowSource {
  source: InventoryTypeSource;
  /**
   * True only when the list's probe of this pattern reported `time_series`. `METRICS_INFO` is
   * valid under `TS` alone, so a false value means the source can carry no metrics at all.
   */
  hasTimeSeries: boolean;
}

/**
 * The sources of a type that one row's metrics can come from, in definition order: those the
 * row's provenance names, or every source when provenance names none, which happens when the
 * row matched on identity fields alone.
 */
export const getEntityRowSources = (
  sources: readonly InventoryTypeSource[],
  rowProvenance: Record<string, string> | undefined,
  probes: readonly ListProbeDiagnostic[]
): EntityRowSource[] => {
  const suppliedPatterns = new Set(Object.values(rowProvenance ?? {}));
  const kept =
    suppliedPatterns.size > 0
      ? sources.filter(({ indexPattern }) => suppliedPatterns.has(indexPattern))
      : sources;

  return kept.map((source) => ({
    source,
    hasTimeSeries: probes.some(
      ({ indexPattern, outcome }) =>
        indexPattern === source.indexPattern && outcome === 'time_series'
    ),
  }));
};
