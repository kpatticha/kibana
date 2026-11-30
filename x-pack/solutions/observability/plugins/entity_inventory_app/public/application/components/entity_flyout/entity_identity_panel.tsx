/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { EuiCode, EuiFlexGroup, EuiFlexItem, EuiPanel, EuiText, EuiTitle } from '@elastic/eui';
import type { ESQLValue, InventoryRow } from '@kbn/entity-inventory-plugin/common';
import { ENTITY_ID_LABEL, IDENTITY_SECTION_TITLE, NO_VALUE } from './translations';

export interface EntityIdentityPanelProps {
  identityFields: readonly string[];
  row: InventoryRow;
}

/** A cell as one line: a multi-value cell joined, `NO_VALUE` when the row carries nothing. */
const formatIdentityValue = (value: ESQLValue | undefined): string => {
  if (Array.isArray(value)) {
    const present = value.filter((entry) => entry !== null && entry !== undefined);
    return present.length > 0 ? present.join(', ') : NO_VALUE;
  }
  return value === null || value === undefined || value === '' ? NO_VALUE : String(value);
};

const IdentityRow = ({ label, value, ...rest }: { label: string; value: string }) => (
  <EuiFlexGroup gutterSize="s" alignItems="baseline" responsive={false} {...rest}>
    <EuiFlexItem grow={false} css={{ minWidth: 220 }}>
      <EuiText size="s" color="subdued" data-test-subj="entityInventoryIdentityFieldName">
        {label}
      </EuiText>
    </EuiFlexItem>
    <EuiFlexItem>
      <EuiText size="s" data-test-subj="entityInventoryIdentityFieldValue">
        <EuiCode transparentBackground>{value}</EuiCode>
      </EuiText>
    </EuiFlexItem>
  </EuiFlexGroup>
);

/**
 * The identity of the entity behind the row: every identity field of its type with the row's
 * value, and the `entity.id` the inventory computed from them.
 */
export const EntityIdentityPanel = ({ identityFields, row }: EntityIdentityPanelProps) => {
  const entityId = formatIdentityValue(row['entity.id']);

  return (
    <EuiPanel hasBorder hasShadow={false} paddingSize="m" data-test-subj="entityInventoryIdentity">
      <EuiTitle size="xxs">
        <h4>{IDENTITY_SECTION_TITLE}</h4>
      </EuiTitle>
      <EuiFlexGroup direction="column" gutterSize="xs" css={{ marginTop: 8 }}>
        {identityFields.map((field) => (
          <EuiFlexItem key={field} grow={false}>
            <IdentityRow
              label={field}
              value={formatIdentityValue(row[field])}
              data-test-subj="entityInventoryIdentityField"
            />
          </EuiFlexItem>
        ))}
        {entityId !== NO_VALUE && (
          <EuiFlexItem grow={false}>
            <IdentityRow
              label={ENTITY_ID_LABEL}
              value={entityId}
              data-test-subj="entityInventoryIdentityEntityId"
            />
          </EuiFlexItem>
        )}
      </EuiFlexGroup>
    </EuiPanel>
  );
};
