/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useCallback, useState } from 'react';
import type { MetricsGridSettings } from '@kbn/discover-utils';
import { METRICS_GRID_SETTINGS_DEFAULTS, METRICS_GRID_SORT_DEFAULTS } from '@kbn/discover-utils';
import type { MetricsSort } from '@kbn/unified-chart-section-viewer';

export interface MetricsGridSettingsState {
  gridSettings: MetricsGridSettings;
  onGridSettingsChange: (update: Partial<MetricsGridSettings>) => void;
  metricsSort: MetricsSort;
  onMetricsSortChange: (sort: MetricsSort) => void;
}

/**
 * The grid's dimensions, search term, aggregations and sort. `UnifiedMetricsExperienceGrid` is
 * fully controlled on these: without a host that keeps them, its own
 * `onDimensionsChange` is a no-op and every selection in the toolbar is discarded.
 */
export const useMetricsGridSettings = (
  initialSort: MetricsSort = METRICS_GRID_SORT_DEFAULTS
): MetricsGridSettingsState => {
  const [gridSettings, setGridSettings] = useState<MetricsGridSettings>(
    METRICS_GRID_SETTINGS_DEFAULTS
  );
  const [metricsSort, setMetricsSort] = useState<MetricsSort>(initialSort);

  const onGridSettingsChange = useCallback(
    (update: Partial<MetricsGridSettings>) =>
      setGridSettings((previous) => ({ ...previous, ...update })),
    []
  );

  return {
    gridSettings,
    onGridSettingsChange,
    metricsSort,
    onMetricsSortChange: setMetricsSort,
  };
};
