/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { act, renderHook, waitFor } from '@testing-library/react';
import type { UnifiedHistogramFetch$Arguments } from '@kbn/unified-histogram/types';
import { useMetricsGridFetchParams } from './use_metrics_grid_fetch_params';

const ESQL = 'TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "kube-system"';
const OTHER_ESQL = 'TS metrics-k8sclusterreceiver.otel-* | WHERE kubernetes.namespace == "default"';
const RANGE = { from: 'now-15m', to: 'now' };

describe('useMetricsGridFetchParams', () => {
  it('resolves a relative page range to absolute instants', async () => {
    const { result } = renderHook(() => useMetricsGridFetchParams(ESQL, RANGE));

    await waitFor(() => expect(result.current).toBeDefined());

    expect(result.current?.fetchParams.timeRange.from).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(result.current?.fetchParams.timeRange.to).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('keeps the same fetchParams when the range object is re-created with equal bounds', async () => {
    const { result, rerender } = renderHook(({ range }) => useMetricsGridFetchParams(ESQL, range), {
      initialProps: { range: { from: 'now-15m', to: 'now' } },
    });

    await waitFor(() => expect(result.current).toBeDefined());
    const first = result.current?.fetchParams;

    rerender({ range: { from: 'now-15m', to: 'now' } });

    expect(result.current?.fetchParams).toBe(first);
  });

  it('carries the query into fetchParams', async () => {
    const { result } = renderHook(() => useMetricsGridFetchParams(ESQL, RANGE));

    await waitFor(() => expect(result.current).toBeDefined());

    expect(result.current?.fetchParams.query).toEqual({ esql: ESQL });
  });

  it('pushes the new fetchParams onto fetch$ when the query changes', async () => {
    const { result, rerender } = renderHook(({ esql }) => useMetricsGridFetchParams(esql, RANGE), {
      initialProps: { esql: ESQL },
    });

    await waitFor(() => expect(result.current).toBeDefined());

    rerender({ esql: OTHER_ESQL });
    await waitFor(() => expect(result.current?.fetchParams.query).toEqual({ esql: OTHER_ESQL }));

    const emitted: UnifiedHistogramFetch$Arguments[] = [];
    result.current?.fetch$.subscribe((value) => emitted.push(value));

    expect(emitted).toHaveLength(1);
    expect(emitted[0].fetchParams.query).toEqual({ esql: OTHER_ESQL });
  });

  it('carries an abort controller, which Lens dereferences on every reload', async () => {
    const { result } = renderHook(() => useMetricsGridFetchParams(ESQL, RANGE));

    await waitFor(() => expect(result.current).toBeDefined());

    expect(result.current?.fetchParams.abortController).toBeInstanceOf(AbortController);
    expect(result.current?.fetchParams.abortController?.signal.aborted).toBe(false);
  });

  it('aborts the previous request when the query changes', async () => {
    const { result, rerender } = renderHook(({ esql }) => useMetricsGridFetchParams(esql, RANGE), {
      initialProps: { esql: ESQL },
    });

    await waitFor(() => expect(result.current).toBeDefined());
    const first = result.current?.fetchParams.abortController;

    rerender({ esql: OTHER_ESQL });
    await waitFor(() => expect(result.current?.fetchParams.query).toEqual({ esql: OTHER_ESQL }));

    expect(first?.signal.aborted).toBe(true);
    expect(result.current?.fetchParams.abortController).not.toBe(first);
    expect(result.current?.fetchParams.abortController?.signal.aborted).toBe(false);
  });

  it('carries the result columns of the source, keyed by name, so dimensions can be typed', async () => {
    const { result } = renderHook(() => useMetricsGridFetchParams(ESQL, RANGE));

    await waitFor(() => expect(result.current).toBeDefined());

    const { columns, columnsMap } = result.current!.fetchParams;
    expect(columns).toBeDefined();
    expect(columnsMap).toEqual(
      Object.fromEntries((columns ?? []).map((column) => [column.name, column]))
    );
  });

  it('returns undefined while the range cannot be resolved', async () => {
    const { result } = renderHook(() =>
      useMetricsGridFetchParams(ESQL, { from: 'not-a-date', to: 'now' })
    );

    expect(result.current).toBeUndefined();

    // The source still resolves in the background; flush it inside `act` so the state it sets
    // does not land after the test has finished.
    await act(async () => {});

    expect(result.current).toBeUndefined();
  });
});
