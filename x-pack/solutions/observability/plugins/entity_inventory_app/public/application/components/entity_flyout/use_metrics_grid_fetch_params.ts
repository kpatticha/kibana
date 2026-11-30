/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ReplaySubject } from 'rxjs';
import type { HttpStart } from '@kbn/core/public';
import type { DatatableColumn } from '@kbn/expressions-plugin/common';
import type { TimeRange } from '@kbn/es-query';
import { EsqlSource } from '@kbn/data-source';
import type {
  UnifiedHistogramFetch$,
  UnifiedHistogramFetch$Arguments,
  UnifiedHistogramFetchParams,
} from '@kbn/unified-histogram/types';
import { toAbsoluteTimeRange } from '../../utils/to_absolute_time_range';

export interface MetricsGridFetchParams {
  fetchParams: UnifiedHistogramFetchParams;
  fetch$: UnifiedHistogramFetch$;
}

/** The result columns keyed by name, which the grid reads to type each dimension field. */
const toColumnsMap = (columns: readonly DatatableColumn[]): Record<string, DatatableColumn> =>
  Object.fromEntries(columns.map((column) => [column.name, column]));

/**
 * The `fetchParams` and `fetch$` that `UnifiedMetricsExperienceGrid` reads, built for one ES|QL
 * query outside Discover. Returns `undefined` until the `EsqlSource` resolves, and whenever
 * `dateRange` does not parse. `http` lets the source resolve its result schema, without which
 * the grid cannot type the dimension fields and the dimensions selector does not work.
 */
export const useMetricsGridFetchParams = (
  esql: string,
  dateRange: TimeRange,
  http?: HttpStart
): MetricsGridFetchParams | undefined => {
  const { from, to } = dateRange;
  // The grid refetches on every new `fetchParams` identity, so a relative range is resolved once
  // per bound change, not once per render.
  const timeRange = useMemo(() => toAbsoluteTimeRange({ from, to }), [from, to]);

  const [dataSource, setDataSource] = useState<EsqlSource | undefined>();

  useEffect(() => {
    let cancelled = false;
    EsqlSource.create({ query: esql, timeFieldName: '@timestamp', http }).then((source) => {
      if (!cancelled) {
        setDataSource(source);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [esql, http]);

  const fetch$Ref = useRef<UnifiedHistogramFetch$>();
  if (!fetch$Ref.current) {
    fetch$Ref.current = new ReplaySubject<UnifiedHistogramFetch$Arguments>(1);
  }
  const fetch$ = fetch$Ref.current;

  // Lens seeds its `expressionAbortController$` from this and dereferences it unguarded on every
  // reload (`data_loader.ts`), so a fetch without one renders a titled panel and no chart.
  const abortControllerRef = useRef<AbortController>();

  const fetchParams = useMemo<UnifiedHistogramFetchParams | undefined>(() => {
    if (!timeRange || !dataSource || dataSource.query !== esql) {
      return undefined;
    }

    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    return {
      requestAdapter: undefined,
      searchSessionId: undefined,
      abortController: abortControllerRef.current,
      dataSource,
      query: { esql },
      filters: [],
      timeRange,
      relativeTimeRange: { from, to },
      esqlVariables: [],
      lastReloadRequestTime: 0,
      isTimeBased: true,
      columns: dataSource.resultColumns,
      columnsMap: toColumnsMap(dataSource.resultColumns),
      breakdown: undefined,
      timeInterval: 'auto',
    };
  }, [timeRange, dataSource, esql, from, to]);

  useEffect(() => {
    if (fetchParams) {
      fetch$.next({ fetchParams, lensVisServiceState: undefined });
    }
  }, [fetch$, fetchParams]);

  // The last request outlives the hook only until the flyout closes; abort it with the component.
  useEffect(() => () => abortControllerRef.current?.abort(), []);

  return fetchParams ? { fetchParams, fetch$ } : undefined;
};
