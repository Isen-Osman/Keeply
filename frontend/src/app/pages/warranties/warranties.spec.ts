import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { WarrantiesPage } from './warranties';

describe('WarrantiesPage', () => {
  let http: HttpTestingController;
  const warranty = {
    productId: 'p1',
    productName: 'Laptop',
    store: 'Store',
    purchaseDate: '2026-01-15',
    warrantyMonths: 24,
    warrantyExpirationDate: '2028-01-15'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WarrantiesPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads all warranties', () => {
    const fixture = TestBed.createComponent(WarrantiesPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();

    const req = http.expectOne(`${environment.apiUrl}/warranties`);
    expect(req.request.method).toBe('GET');
    req.flush([warranty]);
    expect(page.warranties()[0].productName).toBe('Laptop');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Laptop');
  });

  it('loads expiring warranties with the selected number of days', () => {
    const fixture = TestBed.createComponent(WarrantiesPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/warranties`).flush([]);

    page.filter = 'expiring';
    page.days = 14;
    page.changeFilter();

    const req = http.expectOne(`${environment.apiUrl}/warranties/expiring?days=14`);
    expect(req.request.method).toBe('GET');
    req.flush([warranty]);
    expect(page.warranties().length).toBe(1);
  });

  it('loads expired warranties and details for one warranty', () => {
    const fixture = TestBed.createComponent(WarrantiesPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/warranties`).flush([]);

    page.filter = 'expired';
    page.changeFilter();
    http.expectOne(`${environment.apiUrl}/warranties/expired`).flush([warranty]);

    page.select('p1');
    const req = http.expectOne(`${environment.apiUrl}/warranties/p1`);
    expect(req.request.method).toBe('GET');
    req.flush(warranty);
    expect(page.detail()!.store).toBe('Store');
  });
});
