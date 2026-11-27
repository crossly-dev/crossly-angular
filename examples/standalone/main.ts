import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  CrosslyBuyButtonComponent,
  CrosslyCatalogComponent,
  CrosslyPriceIndexComponent,
  provideCrossly,
  type CatalogLoadedDetail,
  type EmbedListing,
} from '@crossly/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CrosslyCatalogComponent, CrosslyBuyButtonComponent, CrosslyPriceIndexComponent],
  template: `
    <h1>My shop</h1>

    <crossly-ng-catalog
      [limit]="12"
      elementClass="shop"
      (loaded)="onLoaded($event)"
      (crosslyError)="error = $event.message"
    >
      <p>Loading listings…</p>
    </crossly-ng-catalog>
    @if (error) {
      <p role="alert">{{ error }}</p>
    }

    <ul>
      @for (l of available; track l.id) {
        <li>
          {{ l.title }}
          <crossly-ng-buy-button [listing]="l.id" label="Buy" (checkout)="track($event.checkoutUrl)" />
        </li>
      }
    </ul>

    <crossly-ng-index slug="crossly-50" range="6m" />
  `,
  styles: [
    `
      /* Style the custom element itself: its :host defaults beat inherited values. */
      :host ::ng-deep crossly-catalog.shop {
        --crossly-accent: #ff5a5f;
      }
    `,
  ],
})
class AppComponent {
  available: EmbedListing[] = [];
  error: string | null = null;

  onLoaded({ listings }: CatalogLoadedDetail): void {
    this.available = listings.filter((l) => l.available).slice(0, 3);
  }
  track(url: string): void {
    console.info('checkout', url);
  }
}

bootstrapApplication(AppComponent, {
  // A publishable key is public by design. Mint one in Crossly → Settings → Embeds.
  providers: [provideCrossly({ pk: 'crossly_pk_live_replace_me' })],
}).catch((err: unknown) => console.error(err));
