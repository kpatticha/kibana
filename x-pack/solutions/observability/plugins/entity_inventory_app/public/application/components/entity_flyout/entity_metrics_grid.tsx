/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React, { useCallback, useMemo } from 'react';
import { EuiPanel, EuiSkeletonText, EuiSpacer, EuiTitle } from '@elastic/eui';
import { Storage } from '@kbn/kibana-utils-plugin/public';
import { UnifiedMetricsExperienceGrid } from '@kbn/unified-chart-section-viewer';
import type { UnifiedHistogramServices } from '@kbn/unified-histogram/types';
import type { UnifiedMetricsGridProps } from '@kbn/unified-chart-section-viewer';
import type { Action } from '@kbn/ui-actions-plugin/public';
import { useKibana } from '../../../hooks/use_kibana';
import { ENTITY_INVENTORY_METRICS_PROFILE_ID } from '../../constants';
import { useEntityInventoryDateRange } from '../../context/date_range_context';
import { useMetricsGridFetchParams } from './use_metrics_grid_fetch_params';
import { useMetricsGridSettings } from './use_metrics_grid_settings';
import { usePinnedMetrics } from './use_pinned_metrics';
import { PINNED_METRICS_TITLE, PIN_METRIC_LABEL, UNPIN_METRIC_LABEL } from './translations';

const PIN_METRIC_ACTION_ID = 'entityInventoryPinMetric';

/** Its own profile id so the pinned grid keeps its page and flyout apart from the full grid's. */
const PINNED_METRICS_PROFILE_ID = `${ENTITY_INVENTORY_METRICS_PROFILE_ID}-pinned`;

export interface EntityMetricsGridProps {
  /** The `TS … | WHERE …` prefix scoping one source to one entity; `METRICS_INFO` is appended by the grid. */
  esql: string;
}

/**
 * The metrics experience grid driven from the inventory instead of Discover: it discovers the
 * entity's metrics with `METRICS_INFO` and charts each one.
 */
export const EntityMetricsGrid = ({ esql }: EntityMetricsGridProps) => {
  const { services } = useKibana();
  const { dateRange } = useEntityInventoryDateRange();

  const histogramServices = useMemo<UnifiedHistogramServices | undefined>(() => {
    const {
      data,
      uiActions,
      uiSettings,
      fieldFormats,
      lens,
      dataViews,
      fieldsMetadata,
      analytics,
    } = services;
    return {
      data,
      uiActions,
      uiSettings,
      fieldFormats,
      lens,
      dataViews,
      fieldsMetadata,
      analytics,
      storage: new Storage(localStorage),
      capabilities: services.application.capabilities,
    };
  }, [services]);

  const { gridSettings, onGridSettingsChange, metricsSort, onMetricsSortChange } =
    useMetricsGridSettings({ sortField: 'recency', sortDirection: 'asc' });

  const { pinnedMetricKeys, isPinned, togglePin } = usePinnedMetrics();

  const actions = useMemo<UnifiedMetricsGridProps['actions']>(
    () => ({
      getExtraChartActions: (metricName: string, metricUniqueKey: string): Action[] => {
        const pinned = isPinned(metricUniqueKey);
        return [
          {
            id: PIN_METRIC_ACTION_ID,
            order: 30,
            type: 'actionButton',
            getDisplayName: () => (pinned ? UNPIN_METRIC_LABEL : PIN_METRIC_LABEL),
            getIconType: () => (pinned ? 'pinFilled' : 'pin'),
            isCompatible: async () => true,
            execute: async () => togglePin(metricUniqueKey),
          },
        ];
      },
    }),
    [isPinned, togglePin]
  );

  // The grid sorts by its host-supplied recency list; feeding it the pins puts them on page one.
  const getRecentlyExploredMetrics = useCallback(() => pinnedMetricKeys, [pinnedMetricKeys]);

  const gridParams = useMetricsGridFetchParams(
    esql,
    dateRange ?? { from: 'now-15m', to: 'now' },
    services.http
  );

  if (!gridParams || !histogramServices) {
    return <EuiSkeletonText lines={3} data-test-subj="entityInventoryMetricsGridLoading" />;
  }

  // Rendered by the full grid itself, between its search toolbar and its charts.
  const renderPinnedSection = () => {
    if (pinnedMetricKeys.length === 0) {
      return null;
    }

    return (
      <>
        <EuiPanel
          hasBorder
          hasShadow={false}
          paddingSize="s"
          data-test-subj="entityInventoryPinnedMetrics"
        >
          <EuiTitle size="xxs">
            <h5>{PINNED_METRICS_TITLE}</h5>
          </EuiTitle>
          <EuiSpacer size="s" />
          {renderGrid(PINNED_METRICS_PROFILE_ID, pinnedMetricKeys)}
        </EuiPanel>
        <EuiSpacer size="m" />
      </>
    );
  };

  const renderGrid = (profileId: string, metricKeysFilter?: readonly string[]) => (
    <UnifiedMetricsExperienceGrid
      actions={actions}
      getRecentlyExploredMetrics={getRecentlyExploredMetrics}
      metricKeysFilter={metricKeysFilter}
      hideToolbar={metricKeysFilter !== undefined}
      renderBeforeCharts={metricKeysFilter === undefined ? renderPinnedSection : undefined}
      services={histogramServices}
      profileId={profileId}
      fetchParams={gridParams.fetchParams}
      fetch$={gridParams.fetch$}
      renderToggleActions={() => undefined}
      gridSettings={gridSettings}
      onGridSettingsChange={onGridSettingsChange}
      metricsSort={metricsSort}
      onMetricsSortChange={onMetricsSortChange}
      isComponentVisible
      isTabSelected
    />
  );

  return renderGrid(ENTITY_INVENTORY_METRICS_PROFILE_ID);
};
