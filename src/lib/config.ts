import { InjectionToken, makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';

export interface CrosslyConfig {
  /** Publishable key (`crossly_pk_live_…` / `crossly_pk_test_…`). Public by design. */
  pk?: string;
  /** Override the API base (the embed's `api` attribute). Defaults to `https://crossly.net/api`. For testing. */
  api?: string;
}

/** Default `pk` / `api` for every Crossly component. Provide it with `provideCrossly()`. */
export const CROSSLY_CONFIG = new InjectionToken<CrosslyConfig>('CROSSLY_CONFIG');

/**
 * `bootstrapApplication(App, { providers: [provideCrossly({ pk: '…' })] })`
 *
 * Sets the default publishable key (and API base) for every Crossly component.
 * A component's own `[pk]` input wins.
 */
export function provideCrossly(config: CrosslyConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CROSSLY_CONFIG, useValue: config }]);
}
