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

    const product = {
      id: 'p1',
      name: 'Laptop',
      store: 'Store',
      price: 999,
      purchaseDate: '2026-01-15',
      warrantyMonths: 24,
      warrantyExpirationDate: '2028-01-15',
    };
    page.products = [product];
    page.edit(product);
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
    expect(page.editingId).toBeNull();
    expect(page.f.name).toBe('');
  });

  it('loads documents when Files is toggled', () => {
    const fixture = TestBed.createComponent(ProductsPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/products`).flush([]);

    page.toggleDocs('p1');

    const req = http.expectOne(`${environment.apiUrl}/documents/product/p1`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 'd1', productId: 'p1', fileName: 'receipt.pdf', uploadedAt: '2026-01-01T00:00:00Z' }]);
    expect(page.docsByProduct['p1'][0].fileName).toBe('receipt.pdf');

    page.toggleDocs('p1');
    expect(page.openDocsId).toBeNull();
  });
});
