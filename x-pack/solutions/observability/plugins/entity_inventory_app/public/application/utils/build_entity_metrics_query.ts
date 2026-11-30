/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { escapeStringValue } from '@kbn/esql-utils';
import type { InventoryRow, InventoryTypeSource } from '@kbn/entity-inventory-plugin/common';
import { getFirstScalar } from './get_first_scalar';

/**
 * The `TS <indexPattern> | WHERE …` prefix that scopes one source to the entity of `row`, ready
 * for `METRICS_INFO` to be appended. Returns `undefined` when no identity field of the row holds
 * a value, since an unscoped query would describe every entity the pattern carries.
 */
export const buildEntityMetricsQuery = (
  row: InventoryRow,
  identityFields: readonly string[],
  source: InventoryTypeSource
): string | undefined => {
  const predicates = identityFields.flatMap((field) => {
    const value = getFirstScalar(row[field]);
    if (value === null || value === undefined || value === '') {
      return [];
    }
    return [`${field} == ${escapeStringValue(String(value))}`];
  });

  if (predicates.length === 0) {
    return undefined;
  }

  const { indexPattern, filter } = source;
  const clauses = filter ? [...predicates, filter] : predicates;

  return `TS ${indexPattern} | WHERE ${clauses.join(' AND ')}`;
};
