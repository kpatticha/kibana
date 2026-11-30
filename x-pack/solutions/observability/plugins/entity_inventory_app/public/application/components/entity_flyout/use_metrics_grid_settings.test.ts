/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { act, renderHook } from '@testing-library/react';
import { METRICS_GRID_SETTINGS_DEFAULTS, METRICS_GRID_SORT_DEFAULTS } from '@kbn/discover-utils';
import { useMetricsGridSettings } from './use_metrics_grid_settings';

describe('useMetricsGridSettings', () => {
  it('starts from the grid defaults', () => {
    const { result } = renderHook(() => useMetricsGridSettings());

    expect(result.current.gridSettings).toEqual(METRICS_GRID_SETTINGS_DEFAULTS);
    expect(result.current.metricsSort).toEqual(METRICS_GRID_SORT_DEFAULTS);
  });

  it('keeps a dimension selection, which the grid reads back as selected', () => {
    const { result } = renderHook(() => useMetricsGridSettings());

    act(() => result.current.onGridSettingsChange({ dimensions: ['k8s.pod.name'] }));

    expect(result.current.gridSettings.dimensions).toEqual(['k8s.pod.name']);
  });

  it('merges an update instead of replacing the whole settings object', () => {
    const { result } = renderHook(() => useMetricsGridSettings());

    act(() => result.current.onGridSettingsChange({ dimensions: ['k8s.pod.name'] }));
    act(() => result.current.onGridSettingsChange({ searchTerm: 'cpu' }));

    expect(result.current.gridSettings.dimensions).toEqual(['k8s.pod.name']);
    expect(result.current.gridSettings.searchTerm).toBe('cpu');
  });

  it('keeps a sort change', () => {
    const { result } = renderHook(() => useMetricsGridSettings());

    act(() => result.current.onMetricsSortChange({ sortField: 'recency', sortDirection: 'desc' }));

    expect(result.current.metricsSort).toEqual({ sortField: 'recency', sortDirection: 'desc' });
  });
});
