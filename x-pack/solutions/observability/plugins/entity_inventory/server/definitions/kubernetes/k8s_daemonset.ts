/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { getPresenceFilter } from '@kbn/entity-store/common';
import type { RegistrableEntityDefinition } from '@kbn/entity-store/server';
import { MANAGED_BY } from '../constants';

/**
 * A Kubernetes daemon set, identified by `<namespace>/<name>` read from the ECS names, which the
 * ECS<->OTel alias layer resolves on the OpenTelemetry stream.
 */
export const k8sDaemonSetDefinition: RegistrableEntityDefinition = {
  type: 'k8s.daemonset',
  name: 'K8s DaemonSet',
  description: 'A Kubernetes daemon set, read from the OpenTelemetry k8sclusterreceiver.',
  managedBy: MANAGED_BY,
  identityField: {
    euidRanking: {
      branches: [
        {
          ranking: [
            [
              { field: 'kubernetes.namespace' },
              { sep: '/' },
              { field: 'kubernetes.daemonset.name' },
            ],
          ],
        },
      ],
    },
    documentsFilter: getPresenceFilter([['kubernetes.namespace', 'kubernetes.daemonset.name']]),
  },
  dynamic: {
    displayLabels: [
      { name: 'kubernetes.namespace', label: 'Namespace' },
      { name: 'k8s.cluster.name', label: 'Cluster' },
    ],
    sources: [
      {
        indexPattern: 'metrics-k8sclusterreceiver.otel-*',
        attributes: [{ name: 'k8s.cluster.name', field: 'orchestrator.cluster.name' }],
      },
    ],
    suggestedFilters: ['k8s.cluster.name', 'kubernetes.namespace'],
  },
};
