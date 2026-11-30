/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { buildEntityMetricsQuery } from './build_entity_metrics_query';

const IDENTITY_FIELDS = ['kubernetes.namespace', 'kubernetes.deployment.name'];
const OTEL = { indexPattern: 'metrics-k8sclusterreceiver.otel-*' };
const ECS = {
  indexPattern: 'metrics-kubernetes.state_deployment-*',
  filter: 'metricset.name == "state_deployment"',
};
const ROW = {
  'kubernetes.namespace': 'kube-system',
  'kubernetes.deployment.name': 'coredns',
};

describe('buildEntityMetricsQuery', () => {
  it('ANDs every identity field that has a value', () => {
    expect(buildEntityMetricsQuery(ROW, IDENTITY_FIELDS, OTEL)).toBe(
      'TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "kube-system" AND kubernetes.deployment.name == "coredns"'
    );
  });

  it('ANDs the source filter after the identity predicate', () => {
    expect(buildEntityMetricsQuery(ROW, IDENTITY_FIELDS, ECS)).toBe(
      'TS metrics-kubernetes.state_deployment-* | WHERE kubernetes.namespace == "kube-system" AND kubernetes.deployment.name == "coredns" AND metricset.name == "state_deployment"'
    );
  });

  it('leaves out an identity field the row has no value for', () => {
    expect(
      buildEntityMetricsQuery({ 'kubernetes.namespace': 'kube-system' }, IDENTITY_FIELDS, OTEL)
    ).toBe('TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "kube-system"');
  });

  it('returns undefined when no identity field has a value', () => {
    expect(buildEntityMetricsQuery({ 'kubernetes.namespace': null }, IDENTITY_FIELDS, OTEL)).toBe(
      undefined
    );
  });

  it('returns undefined when an identity value is an empty string', () => {
    expect(
      buildEntityMetricsQuery({ 'kubernetes.namespace': '' }, ['kubernetes.namespace'], OTEL)
    ).toBe(undefined);
  });

  it('escapes a value containing a quote or a backslash', () => {
    expect(
      buildEntityMetricsQuery(
        { 'kubernetes.namespace': 'we"ird\\ns' },
        ['kubernetes.namespace'],
        OTEL
      )
    ).toBe('TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "we\\"ird\\\\ns"');
  });

  it('takes the first value of a multi-value identity cell', () => {
    expect(
      buildEntityMetricsQuery(
        { 'kubernetes.namespace': ['a', 'b'] },
        ['kubernetes.namespace'],
        OTEL
      )
    ).toBe('TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "a"');
  });

  it('renders a numeric identity value as a string literal', () => {
    expect(buildEntityMetricsQuery({ 'host.id': 42 }, ['host.id'], OTEL)).toBe(
      'TS metrics-k8sclusterreceiver.otel-* | WHERE host.id == "42"'
    );
  });
});
