import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { ProductsPage } from './products';

describe('ProductsPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductsPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates the edited product and resets the form', () => {
    const fixture = TestBed.createComponent(ProductsPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/products`).flush([]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);

    const product = {
      id: 'p1',
      name: 'Laptop',
      store: 'Store',
      price: 999,
      purchaseDate: '2026-01-15',
      warrantyMonths: 24,
      warrantyExpirationDate: '2028-01-15',
    };
    page.products.set([product]);
    page.edit(product);

    const load = http.expectOne(`${environment.apiUrl}/products/p1`);
    expect(load.request.method).toBe('GET');
    load.flush(product);
    fixture.detectChanges();

    expect(page.f.name).toBe('Laptop');
    expect(page.f.purchaseDate).toBe('2026-01-15');
    expect(page.editingId).toBe('p1');

    page.f.name = 'Laptop Pro';
    page.save();

    const req = http.expectOne(`${environment.apiUrl}/products/p1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.name).toBe('Laptop Pro');
    req.flush({ ...product, name: 'Laptop Pro' });

    http.expectOne(`${environment.apiUrl}/products`).flush([]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);
    expect(page.editingId).toBeNull();
    expect(page.f.name).toBe('');
  });

  it('loads documents when Files is toggled', () => {
    const fixture = TestBed.createComponent(ProductsPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/products`).flush([]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);

    page.toggleDocs('p1');

    const req = http.expectOne(`${environment.apiUrl}/documents/product/p1`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 'd1', productId: 'p1', fileName: 'receipt.pdf', uploadedAt: '2026-01-01T00:00:00Z' }]);
    expect(page.docsByProduct()['p1'][0].fileName).toBe('receipt.pdf');

    page.toggleDocs('p1');
    expect(page.openDocsId).toBeNull();
  });

  it('creates claims for a product and filters other products out', () => {
    const fixture = TestBed.createComponent(ProductsPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/products`).flush([]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);
    page.products.set([{ id: 'p1', name: 'Laptop', store: 'Store', warrantyExpirationDate: '2028-01-15' }]);
    fixture.detectChanges();

    page.toggleClaims('p1');
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/claims`).flush([
      { id: 'c1', productId: 'p1', description: 'Broken', status: 'Open', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'c2', productId: 'p2', description: 'Other', status: 'Open', createdAt: '2026-01-01T00:00:00Z' }
    ]);
    expect(page.claimsByProduct()['p1'].length).toBe(1);

    page.showClaim('c1');
    const detail = http.expectOne(`${environment.apiUrl}/claims/c1`);
    expect(detail.request.method).toBe('GET');
    detail.flush({ id: 'c1', productId: 'p1', description: 'Broken', status: 'Open', createdAt: '2026-01-01T00:00:00Z' });
    expect(page.claimDetail()!.description).toBe('Broken');

    page.claimDescription = 'Not powering on';
    page.createClaim('p1');
    const post = http.expectOne(`${environment.apiUrl}/claims`);
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ productId: 'p1', description: 'Not powering on' });
    post.flush({ id: 'c3', productId: 'p1', description: 'Not powering on', status: 'Open' });
    http.expectOne(`${environment.apiUrl}/claims`).flush([]);
    expect(page.claimDescription).toBe('');

    page.changeStatus('c1', 'InProgress');
    const patch = http.expectOne(`${environment.apiUrl}/claims/c1/status`);
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ status: 'InProgress' });
    patch.flush({ id: 'c1', productId: 'p1', description: 'Broken', status: 'InProgress' });
    http.expectOne(`${environment.apiUrl}/claims`).flush([]);
  });

  it('creates a product and reloads the list', () => {
    const fixture = TestBed.createComponent(ProductsPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/products`).flush([]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);

    expect(page.f.purchaseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    page.f.store = '';
    page.save();
    http.expectNone(`${environment.apiUrl}/products`);

    page.f = { name: 'New', store: 'Shop', price: 10, purchaseDate: '2026-01-01', warrantyMonths: 12 };
    page.save();
    const post = http.expectOne(`${environment.apiUrl}/products`);
    expect(post.request.method).toBe('POST');
    expect(post.request.body.store).toBe('Shop');
    post.flush({ id: 'p1', ...post.request.body });

    http.expectOne(`${environment.apiUrl}/products`).flush([{ id: 'p1', name: 'New' }]);
    http.expectOne(`${environment.apiUrl}/documents`).flush([]);
    expect(page.f.name).toBe('');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('New');
  });
});
