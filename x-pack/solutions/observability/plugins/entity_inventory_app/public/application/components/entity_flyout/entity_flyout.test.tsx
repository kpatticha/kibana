/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { InventoryType, ListResponse } from '@kbn/entity-inventory-plugin/common';
import { EntityFlyout } from './entity_flyout';

jest.mock('./entity_overview_tab', () => ({
  EntityOverviewTab: ({ provenance, probes }: { provenance?: object; probes: unknown[] }) => (
    <div data-test-subj="mockOverviewTab">
      {JSON.stringify(provenance)}|{probes.length}
    </div>
  ),
}));

const entityType: InventoryType = {
  type: 'k8s.deployment',
  name: 'K8s Deployment',
  identityFields: ['kubernetes.namespace', 'kubernetes.deployment.name'],
  columns: [],
  suggestedFilters: [],
  sources: [{ indexPattern: 'metrics-k8sclusterreceiver.otel-*' }],
};

const row = {
  'entity.id': 'abc123',
  'kubernetes.namespace': 'kube-system',
  'kubernetes.deployment.name': 'coredns',
};

const list = {
  columns: [],
  rows: [row],
  provenance: { abc123: { 'k8s.cluster.name': 'metrics-k8sclusterreceiver.otel-*' } },
  truncated: false,
  queries: [],
  probes: [],
  timings: {
    definitionMs: 0,
    planningMs: 0,
    probesMs: 0,
    queriesMs: 0,
    processingMs: 0,
    totalMs: 0,
  },
  unavailableColumns: [],
} satisfies ListResponse;

describe('EntityFlyout', () => {
  it('titles the flyout with the row identity values', () => {
    render(<EntityFlyout entityType={entityType} row={row} list={list} onClose={jest.fn()} />);

    expect(screen.getByTestId('entityInventoryFlyoutTitle')).toHaveTextContent(
      'kube-system/coredns'
    );
  });

  it('opens on the overview tab', () => {
    render(<EntityFlyout entityType={entityType} row={row} list={list} onClose={jest.fn()} />);

    expect(screen.getByTestId('mockOverviewTab')).toBeInTheDocument();
  });

  it('passes the clicked row provenance and the list probes to the overview tab', () => {
    render(<EntityFlyout entityType={entityType} row={row} list={list} onClose={jest.fn()} />);

    expect(screen.getByTestId('mockOverviewTab')).toHaveTextContent(
      '{"k8s.cluster.name":"metrics-k8sclusterreceiver.otel-*"}|0'
    );
  });

  it('shows the metadata tab placeholder when it is selected', async () => {
    render(<EntityFlyout entityType={entityType} row={row} list={list} onClose={jest.fn()} />);

    await userEvent.click(screen.getByTestId('entityInventoryFlyoutTab-metadata'));

    expect(screen.queryByTestId('mockOverviewTab')).not.toBeInTheDocument();
    expect(screen.getByTestId('entityInventoryFlyoutMetadataPlaceholder')).toBeInTheDocument();
  });

  it('calls onClose when the flyout is dismissed', async () => {
    const onClose = jest.fn();
    render(<EntityFlyout entityType={entityType} row={row} list={list} onClose={onClose} />);

    await userEvent.click(screen.getByTestId('euiFlyoutCloseButton'));

    expect(onClose).toHaveBeenCalled();
  });
});
