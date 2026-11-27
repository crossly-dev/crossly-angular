import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  Output,
  PLATFORM_ID,
  inject,
  signal,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CROSSLY_CONFIG } from './config';
import { mountCrosslyElement, type CrosslyAttrs, type CrosslyElementHandle } from './element';
import type { CrosslyTag } from './loader';
import type { ErrorDetail } from './types';

/**
 * Shared behaviour of the four components.
 *
 * The custom element is created imperatively, inside this component's host,
 * with every attribute already set, and only then connected. Angular applies
 * template bindings AFTER it inserts an element, so a `<crossly-catalog
 * [attr.pk]="…">` in a template would connect with no attributes and then
 * reload once per binding. Creating it here gives exactly one request, and it
 * means your templates never contain an unknown element: no
 * `CUSTOM_ELEMENTS_SCHEMA` needed anywhere.
 */
@Directive()
export abstract class CrosslyElementBase implements AfterViewInit, OnChanges, OnDestroy {
  /** Publishable key. Falls back to `provideCrossly()`. */
  @Input() pk?: string;
  /** Override the API base. For testing. */
  @Input() api?: string;
  /** `class` for the custom element (style it with `--crossly-*` variables and `::part`). */
  @Input() elementClass?: string;
  /** Inline `style` for the custom element, e.g. `--crossly-accent: #ff5a5f`. */
  @Input() elementStyle?: string;

  /** `crossly:error`: the API rejected the request, or the embed script failed to load. */
  @Output() readonly crosslyError = new EventEmitter<ErrorDetail>();

  /** `true` once the custom element is in the DOM; until then the projected fallback content shows. */
  protected readonly mounted = signal(false);

  protected abstract readonly tag: CrosslyTag;
  /** Element-specific attributes. */
  protected abstract attributes(): CrosslyAttrs;
  /** DOM event name → handler. */
  protected abstract listeners(): Record<string, (detail: never) => void>;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = inject(CROSSLY_CONFIG, { optional: true });
  private readonly zone = inject(NgZone);
  private handle: CrosslyElementHandle | undefined;
  private cleanup: (() => void) | undefined;

  /** The custom element, once mounted. */
  get element(): HTMLElement | undefined {
    return this.handle?.element;
  }

  ngAfterViewInit(): void {
    // Never on the server: @crossly/embed defines HTMLElement subclasses when it loads.
    if (!isPlatformBrowser(this.platformId)) return;
    const listeners = this.listeners();
    this.cleanup = mountCrosslyElement({
      host: this.host.nativeElement,
      tag: this.tag,
      attrs: () => this.allAttributes(),
      events: Object.fromEntries(
        Object.entries(listeners).map(([name, fn]) => [name, (detail: never) => this.zone.run(() => fn(detail))]),
      ),
      onError: (detail) => this.zone.run(() => this.crosslyError.emit(detail)),
      onReady: (handle) => {
        this.handle = handle;
        this.zone.run(() => this.mounted.set(true));
      },
    });
  }

  ngOnChanges(): void {
    this.handle?.update(this.allAttributes());
  }

  ngOnDestroy(): void {
    this.cleanup?.();
    this.cleanup = undefined;
    this.handle = undefined;
  }

  private allAttributes(): CrosslyAttrs {
    return {
      pk: this.pk ?? this.config?.pk,
      api: this.api ?? this.config?.api,
      class: this.elementClass,
      style: this.elementStyle,
      ...this.attributes(),
    };
  }
}
