/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import type { ListProbeDiagnostic, ProbeOutcomeKind } from '@kbn/entity-inventory-plugin/common';
import { getEntityRowSources } from './get_entity_row_sources';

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

describe('getEntityRowSources', () => {
  it('keeps only the sources provenance names', () => {
    expect(
      getEntityRowSources([ECS, OTEL], { 'k8s.cluster.name': OTEL.indexPattern }, [
        probe(OTEL.indexPattern, 'time_series'),
      ])
    ).toEqual([{ source: OTEL, hasTimeSeries: true }]);
  });

  it('keeps the definition order when provenance names both', () => {
    expect(
      getEntityRowSources(
        [ECS, OTEL],
        { 'k8s.cluster.name': OTEL.indexPattern, 'k8s.deployment.paused': ECS.indexPattern },
        [probe(ECS.indexPattern, 'time_series'), probe(OTEL.indexPattern, 'time_series')]
      ).map(({ source }) => source)
    ).toEqual([ECS, OTEL]);
  });

  it('falls back to every source when provenance is absent', () => {
    expect(getEntityRowSources([ECS, OTEL], undefined, []).map(({ source }) => source)).toEqual([
      ECS,
      OTEL,
    ]);
  });

  it('falls back to every source when provenance is empty', () => {
    expect(getEntityRowSources([ECS, OTEL], {}, []).map(({ source }) => source)).toEqual([
      ECS,
      OTEL,
    ]);
  });

  it('marks a source whose probe found no time series', () => {
    expect(
      getEntityRowSources([OTEL], undefined, [probe(OTEL.indexPattern, 'no_time_series')])
    ).toEqual([{ source: OTEL, hasTimeSeries: false }]);
  });

  it('marks a source whose probe failed', () => {
    expect(getEntityRowSources([OTEL], undefined, [probe(OTEL.indexPattern, 'failed')])).toEqual([
      { source: OTEL, hasTimeSeries: false },
    ]);
  });

  it('marks a source with no probe at all', () => {
    expect(getEntityRowSources([OTEL], undefined, [])).toEqual([
      { source: OTEL, hasTimeSeries: false },
    ]);
  });
});
