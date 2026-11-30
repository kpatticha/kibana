/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { i18n } from '@kbn/i18n';

export const OVERVIEW_TAB_LABEL = i18n.translate(
  'xpack.entityInventoryApp.flyout.overviewTabLabel',
  { defaultMessage: 'Overview' }
);

export const METADATA_TAB_LABEL = i18n.translate(
  'xpack.entityInventoryApp.flyout.metadataTabLabel',
  { defaultMessage: 'Metadata' }
);

export const METADATA_TAB_PLACEHOLDER = i18n.translate(
  'xpack.entityInventoryApp.flyout.metadataTabPlaceholder',
  { defaultMessage: 'Metadata is not part of this preview yet.' }
);

export const CLOSE_FLYOUT_LABEL = i18n.translate('xpack.entityInventoryApp.flyout.closeLabel', {
  defaultMessage: 'Close',
});

export const OPEN_FLYOUT_LABEL = i18n.translate('xpack.entityInventoryApp.flyout.openLabel', {
  defaultMessage: 'View entity details',
});

export const NO_TIME_SERIES_TITLE = i18n.translate(
  'xpack.entityInventoryApp.flyout.noTimeSeriesTitle',
  { defaultMessage: 'No metrics from this source' }
);

export const getNoTimeSeriesText = (indexPattern: string) =>
  i18n.translate('xpack.entityInventoryApp.flyout.noTimeSeriesText', {
    defaultMessage:
      '{indexPattern} has no readable time series index in this range, so its metrics cannot be listed.',
    values: { indexPattern },
  });

export const NO_IDENTITY_TITLE = i18n.translate('xpack.entityInventoryApp.flyout.noIdentityTitle', {
  defaultMessage: 'No metrics for this entity',
});

export const getNoIdentityText = (indexPattern: string) =>
  i18n.translate('xpack.entityInventoryApp.flyout.noIdentityText', {
    defaultMessage:
      'This row carries no identity value, so {indexPattern} cannot be narrowed to one entity.',
    values: { indexPattern },
  });

export const IDENTITY_SECTION_TITLE = i18n.translate(
  'xpack.entityInventoryApp.flyout.identitySectionTitle',
  { defaultMessage: 'Identity' }
);

export const ENTITY_ID_LABEL = i18n.translate('xpack.entityInventoryApp.flyout.entityIdLabel', {
  defaultMessage: 'entity.id',
});

/** Shown in place of an identity value the row does not carry. */
export const NO_VALUE = '\u2014';

export const PIN_METRIC_LABEL = i18n.translate('xpack.entityInventoryApp.flyout.pinMetricLabel', {
  defaultMessage: 'Pin metric',
});

export const UNPIN_METRIC_LABEL = i18n.translate(
  'xpack.entityInventoryApp.flyout.unpinMetricLabel',
  { defaultMessage: 'Unpin metric' }
);

export const PINNED_METRICS_TITLE = i18n.translate(
  'xpack.entityInventoryApp.flyout.pinnedMetricsTitle',
  { defaultMessage: 'Pinned metrics' }
);
