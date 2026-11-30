/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import type {
  InventoryType,
  ListProbeDiagnostic,
  ProbeOutcomeKind,
} from '@kbn/entity-inventory-plugin/common';
import { EntityOverviewTab } from './entity_overview_tab';

jest.mock('./entity_metrics_grid', () => ({
  EntityMetricsGrid: ({ esql }: { esql: string }) => (
    <div data-test-subj="mockMetricsGrid">{esql}</div>
  ),
}));

const OTEL = { indexPattern: 'metrics-k8sclusterreceiver.otel-*' };
const ECS = {
  indexPattern: 'metrics-kubernetes.state_deployment-*',
  filter: 'metricset.name == "state_deployment"',
};

const probe = (indexPattern: string, outcome: ProbeOutcomeKind): ListProbeDiagnostic => ({
  indexPattern,
  outcome,
  esql: `TS ${indexPattern} | LIMIT 1`,
  params: [],
  error: null,
  took: null,
  documentsFound: null,
  valuesLoaded: null,
  rowsEmitted: null,
  cpuNanos: null,
  driverNanos: null,
  bytesRead: null,
  shards: null,
  isPartial: null,
});

const entityType: InventoryType = {
  type: 'k8s.deployment',
  name: 'K8s Deployment',
  identityFields: ['kubernetes.namespace', 'kubernetes.deployment.name'],
  columns: [],
  suggestedFilters: [],
  sources: [ECS, OTEL],
};

const row = {
  'kubernetes.namespace': 'kube-system',
  'kubernetes.deployment.name': 'coredns',
};

describe('EntityOverviewTab', () => {
  it('shows the identity of the entity above the sources', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={{ ...row, 'entity.id': 'abc123' }}
        provenance={undefined}
        probes={[probe(OTEL.indexPattern, 'time_series')]}
      />
    );

    const identity = screen.getByTestId('entityInventoryIdentity');
    expect(identity).toHaveTextContent('kubernetes.namespace');
    expect(identity).toHaveTextContent('kube-system');
    expect(identity).toHaveTextContent('abc123');
  });

  it('renders one grid per source the row came from, in definition order', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={undefined}
        probes={[probe(ECS.indexPattern, 'time_series'), probe(OTEL.indexPattern, 'time_series')]}
      />
    );

    const grids = screen.getAllByTestId('mockMetricsGrid');
    expect(grids).toHaveLength(2);
    expect(grids[0]).toHaveTextContent('TS metrics-kubernetes.state_deployment-*');
    expect(grids[1]).toHaveTextContent('TS metrics-k8sclusterreceiver.otel-*');
  });

  it('scopes each grid query to the row identity', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={{ 'k8s.cluster.name': OTEL.indexPattern }}
        probes={[probe(OTEL.indexPattern, 'time_series')]}
      />
    );

    expect(screen.getByTestId('mockMetricsGrid')).toHaveTextContent(
      'WHERE kubernetes.namespace == "kube-system" AND kubernetes.deployment.name == "coredns"'
    );
  });

  it('shows the full METRICS_INFO query of each source', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={{ 'k8s.cluster.name': OTEL.indexPattern }}
        probes={[probe(OTEL.indexPattern, 'time_series')]}
      />
    );

    expect(screen.getByTestId('entityInventoryFlyoutSourceQuery')).toHaveTextContent(
      'TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "kube-system" AND kubernetes.deployment.name == "coredns" | METRICS_INFO'
    );
  });

  it('shows the source filter in the query of a filtered source', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={{ 'k8s.deployment.paused': ECS.indexPattern }}
        probes={[probe(ECS.indexPattern, 'time_series')]}
      />
    );

    expect(screen.getByTestId('entityInventoryFlyoutSourceQuery')).toHaveTextContent(
      'AND metricset.name == "state_deployment" | METRICS_INFO'
    );
  });

  it('shows no query for a source that cannot be charted', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={{ 'k8s.cluster.name': OTEL.indexPattern }}
        probes={[probe(OTEL.indexPattern, 'no_time_series')]}
      />
    );

    expect(screen.queryByTestId('entityInventoryFlyoutSourceQuery')).not.toBeInTheDocument();
  });

  it('shows a callout naming the pattern instead of a grid when the source has no time series', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={row}
        provenance={{ 'k8s.cluster.name': OTEL.indexPattern }}
        probes={[probe(OTEL.indexPattern, 'no_time_series')]}
      />
    );

    expect(screen.queryByTestId('mockMetricsGrid')).not.toBeInTheDocument();
    expect(screen.getByTestId('entityInventoryNoMetricsCallout')).toHaveTextContent(
      'metrics-k8sclusterreceiver.otel-*'
    );
  });

  it('shows the no-identity message and no grid when the row has no identity values', () => {
    render(
      <EntityOverviewTab
        entityType={entityType}
        row={{ 'kubernetes.namespace': null, 'kubernetes.deployment.name': null }}
        provenance={undefined}
        probes={[probe(ECS.indexPattern, 'time_series'), probe(OTEL.indexPattern, 'time_series')]}
      />
    );

    expect(screen.queryByTestId('mockMetricsGrid')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('entityInventoryNoMetricsCallout')).toHaveLength(2);
  });
});
