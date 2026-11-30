/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { EntityIdentityPanel } from './entity_identity_panel';

const IDENTITY_FIELDS = ['kubernetes.namespace', 'kubernetes.deployment.name'];

const getPairs = () =>
  Array.from(document.querySelectorAll('[data-test-subj="entityInventoryIdentityField"]')).map(
    (element) => [
      within(element as HTMLElement).getByTestId('entityInventoryIdentityFieldName').textContent,
      within(element as HTMLElement).getByTestId('entityInventoryIdentityFieldValue').textContent,
    ]
  );

describe('EntityIdentityPanel', () => {
  it('lists every identity field with its value, in definition order', () => {
    render(
      <EntityIdentityPanel
        identityFields={IDENTITY_FIELDS}
        row={{
          'kubernetes.namespace': 'kube-system',
          'kubernetes.deployment.name': 'coredns',
        }}
      />
    );

    expect(getPairs()).toEqual([
      ['kubernetes.namespace', 'kube-system'],
      ['kubernetes.deployment.name', 'coredns'],
    ]);
  });

  it('shows the entity id when the row carries one', () => {
    render(
      <EntityIdentityPanel
        identityFields={IDENTITY_FIELDS}
        row={{ 'entity.id': 'abc123', 'kubernetes.namespace': 'kube-system' }}
      />
    );

    expect(screen.getByTestId('entityInventoryIdentityEntityId')).toHaveTextContent('abc123');
  });

  it('omits the entity id row when the row carries none', () => {
    render(
      <EntityIdentityPanel
        identityFields={IDENTITY_FIELDS}
        row={{ 'kubernetes.namespace': 'ns' }}
      />
    );

    expect(screen.queryByTestId('entityInventoryIdentityEntityId')).not.toBeInTheDocument();
  });

  it('keeps an identity field the row has no value for, shown as empty', () => {
    render(
      <EntityIdentityPanel
        identityFields={IDENTITY_FIELDS}
        row={{ 'kubernetes.namespace': 'kube-system', 'kubernetes.deployment.name': null }}
      />
    );

    expect(getPairs()).toEqual([
      ['kubernetes.namespace', 'kube-system'],
      ['kubernetes.deployment.name', '—'],
    ]);
  });

  it('joins a multi-value identity cell', () => {
    render(
      <EntityIdentityPanel
        identityFields={['host.ip']}
        row={{ 'host.ip': ['10.0.0.1', '10.0.0.2'] }}
      />
    );

    expect(getPairs()).toEqual([['host.ip', '10.0.0.1, 10.0.0.2']]);
  });
});
