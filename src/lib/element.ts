import { loadCrosslyElements, type CrosslyTag } from './loader';
import type { ErrorDetail } from './types';

export type CrosslyAttrs = Record<string, string | number | null | undefined>;

export interface CrosslyElementHandle {
  readonly element: HTMLElement;
  /** Set changed attributes, remove empty ones. Unchanged values are left alone, so they don't trigger a reload. */
  update(attrs: CrosslyAttrs): void;
}

type Listener = (detail: never, event: CustomEvent<never>) => void;

export interface MountOptions {
  host: HTMLElement;
  tag: CrosslyTag;
  attrs: () => CrosslyAttrs;
  /** DOM event name → callback. `crossly:error` goes to `onError`. */
  events: Record<string, Listener>;
  onError: (detail: ErrorDetail, event: CustomEvent<ErrorDetail>) => void;
  onReady: (handle: CrosslyElementHandle) => void;
}

function applyAttrs(el: Element, attrs: CrosslyAttrs): void {
  for (const [name, raw] of Object.entries(attrs)) {
    const value = raw === undefined || raw === null || raw === '' ? null : String(raw);
    if (value === null) {
      if (el.hasAttribute(name)) el.removeAttribute(name);
    } else if (el.getAttribute(name) !== value) {
      el.setAttribute(name, value);
    }
  }
}

/**
 * Register the elements (one shared dynamic import), then create the custom
 * element with every attribute set BEFORE it is connected, and append it to
 * `host`. Its `connectedCallback` therefore runs once, with complete
 * attributes, and makes exactly one request. Returns a cleanup function.
 */
export function mountCrosslyElement(options: MountOptions): () => void {
  let live = true;
  let element: HTMLElement | null = null;
  const listeners: Array<[string, EventListener]> = [];

  loadCrosslyElements().then(
    () => {
      if (!live) return;
      const el = document.createElement(options.tag);
      applyAttrs(el, options.attrs());
      for (const name of [...Object.keys(options.events), 'crossly:error']) {
        const listener = (event: Event) => {
          if (event.target !== el) return;
          const custom = event as CustomEvent<never>;
          if (name === 'crossly:error') options.onError(custom.detail, custom);
          else options.events[name]?.(custom.detail, custom);
        };
        el.addEventListener(name, listener);
        listeners.push([name, listener]);
      }
      options.host.appendChild(el);
      element = el;
      options.onReady({ element: el, update: (attrs) => applyAttrs(el, attrs) });
    },
    (err: unknown) => {
      if (!live) return;
      const detail: ErrorDetail = {
        message: err instanceof Error ? err.message : 'Could not load the Crossly embed.',
      };
      options.onError(detail, new CustomEvent('crossly:error', { detail }));
    },
  );

  return () => {
    live = false;
    if (element) {
      for (const [name, listener] of listeners) element.removeEventListener(name, listener);
      element.remove();
      element = null;
    }
  };
}
