<p align="center">
  <a href="https://crossly.net"><img src="https://crossly.net/logo.png" alt="Crossly" height="64"></a>
</p>
<h1 align="center">@crossly/angular</h1>
<p align="center">Angular standalone components for the Crossly embeddable storefront: catalog, buy button and Vault Markets widgets for your reselling inventory.</p>
<p align="center">
  <a href="https://crossly.net"><img src="https://raw.githubusercontent.com/crossly-dev/.github/main/badges/official-sdk.svg" alt="Official Crossly SDK" height="28"></a><br>
  <a href="https://www.npmjs.com/package/@crossly/angular"><img src="https://img.shields.io/npm/v/@crossly/angular" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@crossly/angular"><img src="https://img.shields.io/npm/dm/@crossly/angular" alt="npm downloads"></a>
  <a href="https://github.com/crossly-dev/crossly-angular/actions/workflows/ci.yml"><img src="https://github.com/crossly-dev/crossly-angular/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/crossly-dev/crossly-angular#compatibility"><img src="https://img.shields.io/badge/angular-20%E2%80%9322-dd0031" alt="Angular 20-22"></a>
  <a href="https://github.com/crossly-dev/crossly-angular/blob/main/LICENSE"><img src="https://img.shields.io/github/license/crossly-dev/crossly-angular" alt="License"></a>
</p>
<p align="center">
  <a href="https://crossly.net/docs">Docs</a> ·
  <a href="https://crossly.net/docs/ref-embeds">Guide</a> ·
  <a href="https://crossly.net/register">Free account</a> ·
  <a href="https://github.com/crossly-dev">All Crossly repos</a>
</p>

## Quick start

### Install

```bash
npm install @crossly/angular
```

Peers: `@angular/core` and `@angular/common` (20–22). `@crossly/embed` is installed with this package (see
[Why `@crossly/embed` is a dependency](#why-crosslyembed-is-a-dependency)).

### Use it

Mint a publishable key in **Crossly → Settings → API & developers → Embed keys**.

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCrossly } from '@crossly/angular';

export const appConfig: ApplicationConfig = {
  providers: [provideCrossly({ pk: 'crossly_pk_live_…' })],
};
```

```ts
// shop.component.ts
import { Component } from '@angular/core';
import {
  CrosslyBuyButtonComponent,
  CrosslyCatalogComponent,
  type CatalogLoadedDetail,
} from '@crossly/angular';

@Component({
  selector: 'app-shop',
  imports: [CrosslyCatalogComponent, CrosslyBuyButtonComponent],
  template: `
    <crossly-ng-catalog [limit]="24" (loaded)="onLoaded($event)" (crosslyError)="onError($event.message)">
      <p>Loading the shop…</p>
    </crossly-ng-catalog>

    <crossly-ng-buy-button listing="lst_123" label="Buy now" />
  `,
})
export class ShopComponent {
  onLoaded({ listings }: CatalogLoadedDetail) {
    console.log(`${listings.length} listings`);
  }
  onError(message: string) {
    console.warn(message);
  }
}
```

`imports: [...CROSSLY_COMPONENTS]` imports all four. A complete standalone app is in
[`examples/standalone`](https://github.com/crossly-dev/crossly-angular/blob/main/examples/standalone/main.ts).

## Overview

Angular standalone components for the [Crossly](https://crossly.net) embeddable storefront. Put your Crossly
listings, a buy button and Vault Markets price widgets on your Angular site, with typed inputs and outputs.

They wrap the custom elements from [`@crossly/embed`](https://github.com/crossly-dev/crossly-embed)
(`<crossly-catalog>`, `<crossly-buy-button>`, `<crossly-index>`, `<crossly-mark>`). Every input, output and
default below comes from that package's source.

- **No `CUSTOM_ELEMENTS_SCHEMA`.** The custom elements are created inside the components, so your templates
  only contain Angular components.
- **SSR-safe.** Nothing runs on the server platform. Projected content is the fallback.
- **One request per mount.** Every attribute is set before the element connects. (Angular applies template
  bindings after it inserts an element, so a raw `<crossly-catalog [attr.pk]>` would fetch once per binding.)
- **No payments on your page.** The buy button sends the buyer to a Crossly-hosted checkout.
- **Public key only.** Uses a publishable key (`crossly_pk_live_…`). It is built to sit in page source.

## Components

Every component accepts:

| input / output | type | |
|---|---|---|
| `[pk]` | `string` | Your publishable key. **Required** here or through `provideCrossly()`. The input wins. Without it the element shows "Missing `pk`". |
| `[api]` | `string` | Overrides the API base (default `https://crossly.net/api`). For testing. |
| `[elementClass]` | `string` | `class` on the custom element. |
| `[elementStyle]` | `string` | Inline style on the custom element, e.g. `--crossly-accent: #ff5a5f`. |
| projected content | | The fallback. Shown on the server and until the elements are registered. |
| `(crosslyError)` | `ErrorDetail` = `{ message: string }` | `crossly:error`: the API rejected the request, or the embed script failed to load. |

Outputs emit the event's `detail`. Each component's host has `display: contents`, so it adds no box to your
layout. The `element` getter returns the underlying custom element once it's mounted.

### `<crossly-ng-catalog>` (`CrosslyCatalogComponent`, wraps `<crossly-catalog>`)

| input / output | type | default | |
|---|---|---|---|
| `[limit]` | `number \| string` | `12` | How many to show, 1–48. |
| `[q]` | `string` | | Free-text filter over title and brand. See [Known limitations](#known-limitations). |
| `(loaded)` | `{ listings: EmbedListing[] }` | | `crossly:loaded`: the listings that were rendered. Not emitted for an empty catalog (the element shows "Nothing listed right now."). |

`EmbedListing` is `{ id, title, description, priceCents, imageUrl, brand, size, condition, available }`. Money is
always integer cents.

### `<crossly-ng-buy-button>` (`CrosslyBuyButtonComponent`, wraps `<crossly-buy-button>`)

The element POSTs `{ items: [{ listingId, quantity }], returnUrl: location.href }` and sends the buyer to the
returned Crossly-hosted URL.

| input / output | type | default | |
|---|---|---|---|
| `[listing]` | `string` | | **Required.** The listing id. |
| `[quantity]` | `number \| string` | `1` | Units (the API accepts 1–10). |
| `[label]` | `string` | `"Buy now"` | Button text. Shows "Starting checkout…" while the request runs. |
| `[target]` | `string` | `'_self'` | `_self` navigates this tab. Any other value goes to `window.open(url, target, 'noopener,noreferrer')`. |
| `(checkout)` | `{ checkoutUrl: string }` | | `crossly:checkout`: the checkout URL was issued, just before navigation. |

### `<crossly-ng-index>` (`CrosslyPriceIndexComponent`, wraps `<crossly-index>`)

A Vault Markets index level, its move, a sparkline, and its quality letter, n markets and as-of date. Shows
**Insufficient data** when the data is too thin.

| input / output | type | default | |
|---|---|---|---|
| `[slug]` | `string` | | **Required.** The index slug, e.g. `crossly-50`. |
| `[range]` | `'1m' \| '3m' \| '6m' \| '1y' \| '5y'` | `'1y'` | Sparkline history. |
| `(loaded)` | `{ index: EmbedIndexWidget }` | | `crossly:loaded`. |

### `<crossly-ng-mark>` (`CrosslyPriceMarkComponent`, wraps `<crossly-mark>`)

One vault market's mark, with its quality letter, trades in the last 30 days and as-of date. Shows **No market
yet** when there isn't one.

| input / output | type | default | |
|---|---|---|---|
| `[bookKey]` | `string` | | **Required.** The market's book key, `<variantId>:<condition>:<grade>`. Set as the element's `key` attribute. |
| `[range]` | `'1m' \| '3m' \| '6m' \| '1y' \| '5y'` | `'1y'` | Sparkline history. |
| `(loaded)` | `{ mark: EmbedMarkWidget }` | | `crossly:loaded`. |

### Other exports

`provideCrossly(config)`, `CROSSLY_CONFIG` (the `InjectionToken`), `CROSSLY_COMPONENTS`, `loadCrosslyElements()`,
`isCrosslyDefined()`, `CROSSLY_TAGS`, `mountCrosslyElement()`, `CrosslyElementBase`, and every detail type
(`EmbedListing`, `EmbedIndexWidget`, `EmbedMarkWidget`, `CatalogLoadedDetail`, `CheckoutDetail`,
`IndexLoadedDetail`, `MarkLoadedDetail`, `ErrorDetail`, `CrosslyRange`, `CrosslyEventMap`).

## Theming

The elements use Shadow DOM and expose CSS custom properties and `::part`s. Set the variables **on the custom
element**, not on a parent: each element declares its own defaults on `:host`, and those override inherited
values. The element isn't part of your component's view, so target it from a global stylesheet (or
`::ng-deep`):

```css
/* styles.css */
crossly-catalog.shop {
  --crossly-accent: #ff5a5f;
  --crossly-min-col: 260px;
}
crossly-catalog.shop::part(card) { box-shadow: 0 2px 8px rgb(0 0 0 / 0.08); }
```

```html
<crossly-ng-catalog elementClass="shop" />
```

| variable | default (light) | dark (`prefers-color-scheme`) |
|---|---|---|
| `--crossly-gap` | `16px` | |
| `--crossly-radius` | `10px` | |
| `--crossly-fg` | `#111` | `#f3f4f6` |
| `--crossly-muted` | `#666` | `#9ca3af` |
| `--crossly-accent` | `#10b981` | |
| `--crossly-card-bg` | `#fff` | `#111827` |
| `--crossly-border` | `#e5e7eb` | `#374151` |
| `--crossly-min-col` | `200px` | |

| element | parts |
|---|---|
| `crossly-catalog` | `grid`, `card`, `image`, `title`, `meta`, `price` |
| `crossly-buy-button` | `button` |
| `crossly-index`, `crossly-mark` | `widget`, `title`, `value`, `change` (index), `image` (mark), `sparkline`, `meta` |

## SSR

`@crossly/embed` declares `class … extends HTMLElement` at module scope, so it must never load on the server.
The components check `isPlatformBrowser`. On the server they render only their projected content. In the
browser, `ngAfterViewInit` runs one shared dynamic `import('@crossly/embed')`. Then the component creates the
element with every attribute set and connects it.

## Known limitations

These come from `@crossly/embed` 0.1.0 and the live API:

- **`crossly:checkout` can't be cancelled yet.** The event is dispatched as `cancelable`, but 0.1.0 navigates
  even if you call `preventDefault()`.
- **`q` (text search).** For a fresh search, the API requires a proof-of-work header. The 0.1.0 element doesn't
  send one, so a `q` search surfaces as `(crosslyError)`.
- **Origin allowlist.** If your key has an allowlist (Settings → API & developers → Embed keys), the page origin must be on it. That
  covers both the requests and the checkout `returnUrl`, which is always the current page.

## Why `@crossly/embed` is a dependency

It's a regular dependency, not a peer (it's in `allowedNonPeerDependencies` for ng-packagr). These components
are a typed facade over one exact contract (attribute names, event names, `detail` shapes), so this package
states which embed range it was written against and installs it with itself. If your page also loads the hosted
`embed.js`, nothing breaks: registration skips tags that are already defined.

## Compatibility

| | |
|---|---|
| Angular | peer range 20–22. Built with ng-packagr 22 (partial compilation). CI tests Angular 22, zoneless. |
| Change detection | zone.js or zoneless. Outputs are emitted inside `NgZone`. |

## Links

- [Create a free Crossly account](https://crossly.net/register)
- [Embeds API reference](https://crossly.net/docs/ref-embeds)
- [All Crossly developer tools](https://github.com/crossly-dev)
- Crossly docs: https://crossly.net/docs
- The elements: https://github.com/crossly-dev/crossly-embed
- Other frameworks: [React](https://github.com/crossly-dev/crossly-react) · [Next.js](https://github.com/crossly-dev/crossly-next) ·
  [Vue](https://github.com/crossly-dev/crossly-vue) · [Nuxt](https://github.com/crossly-dev/crossly-nuxt) ·
  [Svelte](https://github.com/crossly-dev/crossly-svelte) · [React Native](https://github.com/crossly-dev/crossly-react-native)
- Security: see the org [security policy](https://github.com/crossly-dev/.github/blob/main/SECURITY.md). Use
  private vulnerability reporting on this repo.

## License

[MIT](https://github.com/crossly-dev/crossly-angular/blob/main/LICENSE)

---

<p align="center">
  <a href="https://crossly.net"><img src="https://raw.githubusercontent.com/crossly-dev/.github/main/badges/crossly.svg" alt="Crossly"></a>
</p>
<p align="center">
  <b>Crossly</b>: list once, sell everywhere.<br>
  <a href="https://crossly.net">Website</a> · <a href="https://crossly.net/docs">API docs</a> · <a href="https://github.com/crossly-dev/crossly-sdk">SDK</a> · <a href="https://github.com/crossly-dev/crossly-cli">CLI</a> · <a href="https://github.com/crossly-dev/crossly-mcp">MCP</a> · <a href="https://github.com/crossly-dev">All repos</a>
</p>
