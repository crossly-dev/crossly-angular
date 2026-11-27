# Changelog

All notable changes to `@crossly/angular` are documented here. This project follows
[Semantic Versioning](https://semver.org/).

## 0.1.0 - 2026-11-27

First release.

- Standalone components `<crossly-ng-catalog>`, `<crossly-ng-buy-button>`, `<crossly-ng-index>` and
  `<crossly-ng-mark>` wrap the `@crossly/embed` ^0.1.0 custom elements, with typed `@Input`s and `@Output`s
  (`loaded`, `checkout`, `crosslyError`).
- `provideCrossly({ pk, api })` sets app-wide defaults.
- The custom elements are created inside the component, so apps never need `CUSTOM_ELEMENTS_SCHEMA`. Every
  attribute is set before the element connects, so a mount makes one request.
- SSR-safe: nothing runs on the server platform. Projected content is the fallback.
- Built with ng-packagr (partial compilation, FESM2022).
