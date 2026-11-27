import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CrosslyElementBase } from './base';
import type { CrosslyAttrs } from './element';
import type {
  CatalogLoadedDetail,
  CheckoutDetail,
  CrosslyRange,
  IndexLoadedDetail,
  MarkLoadedDetail,
} from './types';

// Projected content is the fallback: shown on the server and until the element is registered.
const TEMPLATE = '@if (!mounted()) {<ng-content />}';
const HOST = { style: 'display: contents' };

/**
 * `<crossly-catalog>`: the seller's active listings as a responsive grid.
 *
 * ```html
 * <crossly-ng-catalog pk="crossly_pk_live_…" [limit]="24" (loaded)="onLoaded($event)" />
 * ```
 */
@Component({
  selector: 'crossly-ng-catalog',
  standalone: true,
  template: TEMPLATE,
  host: HOST,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrosslyCatalogComponent extends CrosslyElementBase {
  protected readonly tag = 'crossly-catalog';
  /** How many listings to show, 1–48. The API defaults to 12. */
  @Input() limit?: number | string;
  /** Free-text filter over title and brand. See the README for the proof-of-work caveat. */
  @Input() q?: string;
  /** `crossly:loaded`: the listings that were rendered. Not emitted for an empty catalog. */
  @Output() readonly loaded = new EventEmitter<CatalogLoadedDetail>();

  protected attributes(): CrosslyAttrs {
    return { limit: this.limit, q: this.q };
  }
  protected listeners() {
    return { 'crossly:loaded': (d: CatalogLoadedDetail) => this.loaded.emit(d) };
  }
}

/**
 * `<crossly-buy-button>`: starts a Crossly-hosted checkout. It never takes payment details on your page.
 *
 * ```html
 * <crossly-ng-buy-button listing="lst_123" (checkout)="track($event.checkoutUrl)" />
 * ```
 */
@Component({
  selector: 'crossly-ng-buy-button',
  standalone: true,
  template: TEMPLATE,
  host: HOST,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrosslyBuyButtonComponent extends CrosslyElementBase {
  protected readonly tag = 'crossly-buy-button';
  /** The listing id. */
  @Input({ required: true }) listing!: string;
  /** Units to buy. Default 1 (the API accepts 1–10). */
  @Input() quantity?: number | string;
  /** Button text. Default "Buy now". */
  @Input() label?: string;
  /** `_self` (default) navigates this tab; anything else is passed to `window.open`. */
  @Input() target?: string;
  /** `crossly:checkout`: the hosted checkout URL, just before navigation. Not cancellable in @crossly/embed 0.1.0. */
  @Output() readonly checkout = new EventEmitter<CheckoutDetail>();

  protected attributes(): CrosslyAttrs {
    return { listing: this.listing, quantity: this.quantity, label: this.label, target: this.target };
  }
  protected listeners() {
    return { 'crossly:checkout': (d: CheckoutDetail) => this.checkout.emit(d) };
  }
}

/**
 * `<crossly-index>`: a Crossly Vault Markets index level with its quality, n and as-of date.
 *
 * ```html
 * <crossly-ng-index slug="crossly-50" range="1y" />
 * ```
 */
@Component({
  selector: 'crossly-ng-index',
  standalone: true,
  template: TEMPLATE,
  host: HOST,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrosslyPriceIndexComponent extends CrosslyElementBase {
  protected readonly tag = 'crossly-index';
  /** The index slug, e.g. `crossly-50`. */
  @Input({ required: true }) slug!: string;
  /** Sparkline history. Default `1y`. */
  @Input() range?: CrosslyRange;
  /** `crossly:loaded`: the index payload that was rendered. */
  @Output() readonly loaded = new EventEmitter<IndexLoadedDetail>();

  protected attributes(): CrosslyAttrs {
    return { slug: this.slug, range: this.range };
  }
  protected listeners() {
    return { 'crossly:loaded': (d: IndexLoadedDetail) => this.loaded.emit(d) };
  }
}

/**
 * `<crossly-mark>`: one Vault Markets market's mark, with its quality, 30-day trades and as-of date.
 *
 * ```html
 * <crossly-ng-mark bookKey="var_1:nm:psa10" range="3m" />
 * ```
 */
@Component({
  selector: 'crossly-ng-mark',
  standalone: true,
  template: TEMPLATE,
  host: HOST,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrosslyPriceMarkComponent extends CrosslyElementBase {
  protected readonly tag = 'crossly-mark';
  /** The market's book key, `<variantId>:<condition>:<grade>`. Set as the element's `key` attribute. */
  @Input({ required: true }) bookKey!: string;
  /** Sparkline history. Default `1y`. */
  @Input() range?: CrosslyRange;
  /** `crossly:loaded`: the mark payload that was rendered. */
  @Output() readonly loaded = new EventEmitter<MarkLoadedDetail>();

  protected attributes(): CrosslyAttrs {
    return { key: this.bookKey, range: this.range };
  }
  protected listeners() {
    return { 'crossly:loaded': (d: MarkLoadedDetail) => this.loaded.emit(d) };
  }
}

/** All four components, for `imports: [...CROSSLY_COMPONENTS]`. */
export const CROSSLY_COMPONENTS = [
  CrosslyCatalogComponent,
  CrosslyBuyButtonComponent,
  CrosslyPriceIndexComponent,
  CrosslyPriceMarkComponent,
] as const;
