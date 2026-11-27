/*
 * Public API surface of @crossly/angular.
 */
export {
  CROSSLY_COMPONENTS,
  CrosslyBuyButtonComponent,
  CrosslyCatalogComponent,
  CrosslyPriceIndexComponent,
  CrosslyPriceMarkComponent,
} from './lib/components';
export { CrosslyElementBase } from './lib/base';
export { CROSSLY_CONFIG, provideCrossly } from './lib/config';
export type { CrosslyConfig } from './lib/config';
export { mountCrosslyElement } from './lib/element';
export type { CrosslyAttrs, CrosslyElementHandle, MountOptions } from './lib/element';
export { CROSSLY_TAGS, isCrosslyDefined, loadCrosslyElements } from './lib/loader';
export type { CrosslyTag } from './lib/loader';
export type {
  CatalogLoadedDetail,
  CheckoutDetail,
  CrosslyEventMap,
  CrosslyRange,
  EmbedIndexWidget,
  EmbedListing,
  EmbedMarkWidget,
  ErrorDetail,
  IndexLoadedDetail,
  MarkLoadedDetail,
} from './lib/types';
