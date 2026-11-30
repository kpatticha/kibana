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
 * A Kubernetes node, identified by its name read from the ECS name, which the ECS<->OTel alias
 * layer resolves on the OpenTelemetry stream. Two clusters with the same name land on one id;
 * the cluster is an attribute.
 */
export const k8sNodeDefinition: RegistrableEntityDefinition = {
  type: 'k8s.node',
  name: 'K8s Node',
  description: 'A Kubernetes node, read from the OpenTelemetry k8sclusterreceiver.',
  managedBy: MANAGED_BY,
  identityField: {
    euidRanking: { branches: [{ ranking: [[{ field: 'kubernetes.node.name' }]] }] },
    documentsFilter: getPresenceFilter([['kubernetes.node.name']]),
  },
  dynamic: {
    displayLabels: [{ name: 'k8s.cluster.name', label: 'Cluster' }],
    sources: [
      {
        indexPattern: 'metrics-k8sclusterreceiver.otel-*',
        attributes: [{ name: 'k8s.cluster.name', field: 'orchestrator.cluster.name' }],
      },
    ],
    suggestedFilters: ['k8s.cluster.name'],
  },
};
