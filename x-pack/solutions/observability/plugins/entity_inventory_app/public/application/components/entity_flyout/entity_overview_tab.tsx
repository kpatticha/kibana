/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { EuiCodeBlock, EuiFlexGroup, EuiPanel, EuiSpacer, EuiTitle } from '@elastic/eui';
import { buildMetricsInfoQuery } from '@kbn/esql-utils';
import { KbnWarningCallout } from '@kbn/ui-callout';
import type {
  InventoryRow,
  InventoryType,
  ListProbeDiagnostic,
} from '@kbn/entity-inventory-plugin/common';
import { buildEntityMetricsQuery } from '../../utils/build_entity_metrics_query';
import { getEntityRowSources } from '../../utils/get_entity_row_sources';
import { EntityIdentityPanel } from './entity_identity_panel';
import { EntityMetricsGrid } from './entity_metrics_grid';
import {
  NO_IDENTITY_TITLE,
  NO_TIME_SERIES_TITLE,
  getNoIdentityText,
  getNoTimeSeriesText,
} from './translations';

export interface EntityOverviewTabProps {
  entityType: InventoryType;
  row: InventoryRow;
  /** The clicked row's entry of the list response's `provenance`, absent when it has none. */
  provenance: Record<string, string> | undefined;
  probes: readonly ListProbeDiagnostic[];
}

/** Every metric the entity's own sources carry, one grid per source, in definition order. */
export const EntityOverviewTab = ({
  entityType,
  row,
  provenance,
  probes,
}: EntityOverviewTabProps) => {
  const { identityFields, sources } = entityType;
  const rowSources = getEntityRowSources(sources, provenance, probes);

  return (
    <EuiFlexGroup direction="column" gutterSize="m">
      <EntityIdentityPanel identityFields={identityFields} row={row} />
      {rowSources.map(({ source, hasTimeSeries }) => {
        const { indexPattern } = source;
        const esql = hasTimeSeries
          ? buildEntityMetricsQuery(row, identityFields, source)
          : undefined;

        return (
          <EuiPanel
            key={indexPattern}
            hasBorder
            hasShadow={false}
            paddingSize="m"
            data-test-subj="entityInventoryFlyoutSourcePanel"
          >
            <EuiTitle size="xxs">
              <h4>{indexPattern}</h4>
            </EuiTitle>
            {esql && (
              <>
                <EuiSpacer size="s" />
                <EuiCodeBlock
                  language="esql"
                  fontSize="s"
                  paddingSize="m"
                  isCopyable
                  overflowHeight={140}
                  data-test-subj="entityInventoryFlyoutSourceQuery"
                >
                  {buildMetricsInfoQuery(esql)}
                </EuiCodeBlock>
              </>
            )}
            <EuiSpacer size="s" />
            {esql ? (
              <EntityMetricsGrid esql={esql} />
            ) : (
              <KbnWarningCallout
                announceOnMount
                size="s"
                title={hasTimeSeries ? NO_IDENTITY_TITLE : NO_TIME_SERIES_TITLE}
                text={
                  hasTimeSeries
                    ? getNoIdentityText(indexPattern)
                    : getNoTimeSeriesText(indexPattern)
                }
                data-test-subj="entityInventoryNoMetricsCallout"
              />
            )}
          </EuiPanel>
        );
      })}
    </EuiFlexGroup>
  );
};
