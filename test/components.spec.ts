import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CrosslyBuyButtonComponent,
  CrosslyCatalogComponent,
  CrosslyPriceIndexComponent,
  CrosslyPriceMarkComponent,
  isCrosslyDefined,
  provideCrossly,
  type CatalogLoadedDetail,
  type CheckoutDetail,
  type ErrorDetail,
  type IndexLoadedDetail,
  type MarkLoadedDetail,
} from '../src/public-api';

const PK = 'crossly_pk_test_fixture';
const API = 'https://api.crossly.test/api';
const INDEX = {
  slug: 'crossly-50',
  name: 'Crossly 50',
  level: 104.2,
  changeBps: 431,
  points: [],
  quality: 'A',
  n: 50,
  asOf: '2026-11-26',
  insufficient: false,
  href: 'https://crossly.net/vault/index/crossly-50',
};
const MARK = {
  bookKey: 'var_1:nm:psa10',
  name: 'Charizard',
  label: 'PSA 10',
  imageUrl: null,
  mark: { cents: 125000, quality: 'B', asOf: '2026-11-26T00:00:00Z' },
  trades30d: 4,
  insufficient: false,
  points: [],
  href: 'https://crossly.net/vault/m/var_1',
};
const LISTING = {
  id: 'lst_1',
  title: "Levi's 501",
  description: null,
  priceCents: 4599,
  imageUrl: null,
  brand: "Levi's",
  size: '32',
  condition: 'good',
  available: true,
};

type Reply = { status?: number; body: unknown };
let fetchMock: jest.Mock;
function mockFetch(reply: (url: string, init: RequestInit) => Reply) {
  fetchMock = jest.fn(async (input: string, init: RequestInit = {}) => {
    const { status = 200, body } = reply(String(input), init);
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  });
  (globalThis as { fetch: unknown }).fetch = fetchMock;
  return fetchMock;
}

async function waitFor(assertion: () => void, timeout = 3000): Promise<void> {
  const start = Date.now();
  for (;;) {
    try {
      assertion();
      return;
    } catch (err) {
      if (Date.now() - start > timeout) throw err;
      await new Promise((r) => setTimeout(r, 10));
    }
  }
}

@Component({
  standalone: true,
  imports: [CrosslyCatalogComponent],
  template: `
    <crossly-ng-catalog
      [pk]="pk"
      [api]="api"
      [limit]="limit()"
      elementClass="shop"
      elementStyle="--crossly-accent: #ff5a5f"
      (loaded)="loaded.push($event)"
      (crosslyError)="errors.push($event)"
    >
      <p class="fallback">loading</p>
    </crossly-ng-catalog>
  `,
})
class CatalogHost {
  pk: string | undefined = PK;
  api = API;
  limit = signal(3);
  loaded: CatalogLoadedDetail[] = [];
  errors: ErrorDetail[] = [];
}

@Component({
  standalone: true,
  imports: [CrosslyBuyButtonComponent],
  template: `<crossly-ng-buy-button [pk]="pk" [api]="api" listing="lst_1" [quantity]="2" label="Get it" target="_blank" (checkout)="checkouts.push($event)" />`,
})
class BuyHost {
  pk = PK;
  api = API;
  checkouts: CheckoutDetail[] = [];
}

@Component({
  standalone: true,
  imports: [CrosslyPriceIndexComponent, CrosslyPriceMarkComponent],
  template: `
    <crossly-ng-index [pk]="pk" [api]="api" slug="crossly-50" (loaded)="indexes.push($event)" />
    <crossly-ng-mark [pk]="pk" [api]="api" bookKey="var_1:nm:psa10" range="3m" (loaded)="marks.push($event)" />
  `,
})
class VaultHost {
  pk = PK;
  api = API;
  indexes: IndexLoadedDetail[] = [];
  marks: MarkLoadedDetail[] = [];
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CrosslyCatalogComponent', () => {
  it('shows the fallback, then mounts <crossly-catalog> with attributes and makes one request', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.autoDetectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('loading');

    await waitFor(() => expect(fixture.componentInstance.loaded).toHaveLength(1));
    await fixture.whenStable();
    expect(isCrosslyDefined()).toBe(true);

    const el = root.querySelector('crossly-catalog') as HTMLElement;
    expect(el).not.toBeNull();
    expect(el.getAttribute('pk')).toBe(PK);
    expect(el.getAttribute('limit')).toBe('3');
    expect(el.getAttribute('q')).toBeNull();
    expect(el.getAttribute('class')).toBe('shop');
    expect(el.style.getPropertyValue('--crossly-accent')).toBe('#ff5a5f');
    expect(root.querySelector('.fallback')).toBeNull();

    expect(fixture.componentInstance.loaded[0]).toEqual({ listings: [LISTING] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/embed/v1/catalog?limit=3`);
    expect(init.headers['x-crossly-key']).toBe(PK);
    expect(init.credentials).toBe('omit');
    expect(el.shadowRoot!.textContent).toContain("Levi's 501");
  });

  it('reloads when an input changes', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.autoDetectChanges();
    await waitFor(() => expect(fixture.componentInstance.loaded).toHaveLength(1));
    fixture.componentInstance.limit.set(5);
    await fixture.whenStable();
    await waitFor(() => expect(fixture.componentInstance.loaded).toHaveLength(2));
    expect(fetchMock.mock.calls.at(-1)![0]).toBe(`${API}/embed/v1/catalog?limit=5`);
  });

  it('takes pk and api from provideCrossly()', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    TestBed.configureTestingModule({ providers: [provideCrossly({ pk: 'crossly_pk_test_provided', api: API })] });
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.componentInstance.pk = undefined;
    fixture.autoDetectChanges();
    await waitFor(() => expect(fixture.componentInstance.loaded).toHaveLength(1));
    const el = (fixture.nativeElement as HTMLElement).querySelector('crossly-catalog')!;
    expect(el.getAttribute('pk')).toBe('crossly_pk_test_provided');
  });

  it('emits crosslyError with the API message', async () => {
    mockFetch(() => ({
      status: 401,
      body: { error: { code: 'unauthorized', message: 'A valid Crossly publishable key is required.' } },
    }));
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.autoDetectChanges();
    await waitFor(() => expect(fixture.componentInstance.errors).toHaveLength(1));
    expect(fixture.componentInstance.errors[0]).toEqual({ message: 'A valid Crossly publishable key is required.' });
    expect(fixture.componentInstance.loaded).toHaveLength(0);
  });

  it('removes the element on destroy', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.autoDetectChanges();
    await waitFor(() => expect(fixture.componentInstance.loaded).toHaveLength(1));
    fixture.destroy();
    expect(document.querySelector('crossly-catalog')).toBeNull();
  });

  it('renders only the fallback on the server platform', async () => {
    mockFetch(() => ({ body: { data: [LISTING] } }));
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture = TestBed.createComponent(CatalogHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 50));
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('crossly-catalog')).toBeNull();
    expect(root.textContent).toContain('loading');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('CrosslyBuyButtonComponent', () => {
  it('posts the checkout and emits the hosted checkout URL', async () => {
    const checkoutUrl = 'https://crossly.net/checkout?item=lst_1%3A2&src=embed';
    mockFetch(() => ({ body: { data: { checkoutUrl, mode: 'redirect' } } }));
    const open = jest.spyOn(window, 'open').mockReturnValue(null);
    const fixture = TestBed.createComponent(BuyHost);
    fixture.autoDetectChanges();
    const root = fixture.nativeElement as HTMLElement;

    await waitFor(() => expect(root.querySelector('crossly-buy-button')?.shadowRoot?.querySelector('button')).toBeTruthy());
    const button = root.querySelector('crossly-buy-button')!.shadowRoot!.querySelector('button')!;
    expect(button.textContent).toBe('Get it');
    expect(button.disabled).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    button.click();
    await waitFor(() => expect(fixture.componentInstance.checkouts).toHaveLength(1));
    expect(fixture.componentInstance.checkouts[0]).toEqual({ checkoutUrl });
    expect(open).toHaveBeenCalledWith(checkoutUrl, '_blank', 'noopener,noreferrer');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/embed/v1/checkout`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      items: [{ listingId: 'lst_1', quantity: 2 }],
      returnUrl: window.location.href,
    });
  });
});

describe('CrosslyPriceIndexComponent and CrosslyPriceMarkComponent', () => {
  it('load by slug and by book key (set as the `key` attribute), one request each', async () => {
    mockFetch((url) => ({
      body: { data: url.includes('/vault/index/') ? INDEX : MARK },
    }));
    const fixture = TestBed.createComponent(VaultHost);
    fixture.autoDetectChanges();
    await waitFor(() => {
      expect(fixture.componentInstance.indexes).toHaveLength(1);
      expect(fixture.componentInstance.marks).toHaveLength(1);
    });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('crossly-mark')!.getAttribute('key')).toBe('var_1:nm:psa10');
    expect(fixture.componentInstance.indexes[0]).toEqual({ index: INDEX });
    expect(fixture.componentInstance.marks[0]).toEqual({ mark: MARK });
    const urls = fetchMock.mock.calls.map((c) => c[0]).sort();
    expect(urls).toEqual([
      `${API}/embed/v1/vault/index/crossly-50?range=1y`,
      `${API}/embed/v1/vault/mark?bookKey=var_1%3Anm%3Apsa10&range=3m`,
    ]);
  });
});
