/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React, { useState } from 'react';
import {
  EuiFlyout,
  EuiFlyoutBody,
  EuiFlyoutHeader,
  EuiSpacer,
  EuiTab,
  EuiTabs,
  EuiText,
  EuiTitle,
  useGeneratedHtmlId,
} from '@elastic/eui';
import type {
  InventoryRow,
  InventoryType,
  ListResponse,
} from '@kbn/entity-inventory-plugin/common';
import { getFirstScalar } from '../../utils/get_first_scalar';
import { EntityOverviewTab } from './entity_overview_tab';
import {
  CLOSE_FLYOUT_LABEL,
  METADATA_TAB_LABEL,
  METADATA_TAB_PLACEHOLDER,
  OVERVIEW_TAB_LABEL,
} from './translations';

type FlyoutTabId = 'overview' | 'metadata';

export interface EntityFlyoutProps {
  entityType: InventoryType;
  row: InventoryRow;
  list: ListResponse;
  onClose: () => void;
}

/** The identity values of the row joined with `/`, or the type name when the row carries none. */
const getEntityTitle = (row: InventoryRow, identityFields: readonly string[], typeName: string) => {
  const values = identityFields
    .map((field) => getFirstScalar(row[field]))
    .filter((value) => value !== null && value !== undefined && value !== '');

  return values.length > 0 ? values.join('/') : typeName;
};

/** One entity's detail view: tabbed, with every metric of its own sources on the overview tab. */
export const EntityFlyout = ({ entityType, row, list, onClose }: EntityFlyoutProps) => {
  const [selectedTab, setSelectedTab] = useState<FlyoutTabId>('overview');
  const titleId = useGeneratedHtmlId({ prefix: 'entityInventoryFlyoutTitle' });
  const { identityFields, name } = entityType;

  const entityId = getFirstScalar(row['entity.id']);
  const rowProvenance = typeof entityId === 'string' ? list.provenance[entityId] : undefined;

  return (
    <EuiFlyout
      onClose={onClose}
      aria-labelledby={titleId}
      size="l"
      data-test-subj="entityInventoryFlyout"
      closeButtonProps={{ 'aria-label': CLOSE_FLYOUT_LABEL }}
    >
      <EuiFlyoutHeader hasBorder>
        <EuiTitle size="s">
          <h2 id={titleId} data-test-subj="entityInventoryFlyoutTitle">
            {getEntityTitle(row, identityFields, name)}
          </h2>
        </EuiTitle>
        <EuiSpacer size="s" />
        <EuiTabs bottomBorder={false}>
          <EuiTab
            isSelected={selectedTab === 'overview'}
            onClick={() => setSelectedTab('overview')}
            data-test-subj="entityInventoryFlyoutTab-overview"
          >
            {OVERVIEW_TAB_LABEL}
          </EuiTab>
          <EuiTab
            isSelected={selectedTab === 'metadata'}
            onClick={() => setSelectedTab('metadata')}
            data-test-subj="entityInventoryFlyoutTab-metadata"
          >
            {METADATA_TAB_LABEL}
          </EuiTab>
        </EuiTabs>
      </EuiFlyoutHeader>
      <EuiFlyoutBody>
        {selectedTab === 'overview' ? (
          <EntityOverviewTab
            entityType={entityType}
            row={row}
            provenance={rowProvenance}
            probes={list.probes}
          />
        ) : (
          <EuiText size="s" data-test-subj="entityInventoryFlyoutMetadataPlaceholder">
            {METADATA_TAB_PLACEHOLDER}
          </EuiText>
        )}
      </EuiFlyoutBody>
    </EuiFlyout>
  );
};
