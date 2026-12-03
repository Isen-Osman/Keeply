import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private url = (p: string) => `${environment.apiUrl}${p}`;

  getProducts() { return this.http.get<any[]>(this.url('/products')); }
  getProduct(id: string) { return this.http.get<any>(this.url(`/products/${id}`)); }
  createProduct(body: any) { return this.http.post<any>(this.url('/products'), body); }
  updateProduct(id: string, body: any) { return this.http.put<any>(this.url(`/products/${id}`), body); }
  deleteProduct(id: string) { return this.http.delete(this.url(`/products/${id}`)); }

  getWarranties() { return this.http.get<any[]>(this.url('/warranties')); }
  getExpiring(days = 30) { return this.http.get<any[]>(this.url(`/warranties/expiring?days=${days}`)); }
  getExpired() { return this.http.get<any[]>(this.url('/warranties/expired')); }
  getWarranty(id: string) { return this.http.get<any>(this.url(`/warranties/${id}`)); }

  getClaims() { return this.http.get<any[]>(this.url('/claims')); }
  getClaim(id: string) { return this.http.get<any>(this.url(`/claims/${id}`)); }
  createClaim(body: any) { return this.http.post<any>(this.url('/claims'), body); }
  updateClaimStatus(id: string, status: string) { return this.http.patch<any>(this.url(`/claims/${id}/status`), { status }); }

  getDashboard() { return this.http.get<any>(this.url('/dashboard/summary')); }

  getDocuments(productId: string) { return this.http.get<any[]>(this.url(`/documents/product/${productId}`)); }
  getAllDocuments() { return this.http.get<any[]>(this.url('/documents')); }
  downloadDocument(id: string) { return this.http.get(this.url(`/documents/${id}`), { responseType: 'blob' }); }
  deleteDocument(id: string) { return this.http.delete(this.url(`/documents/${id}`)); }
  uploadDocument(productId: string, file: File) {
    const fd = new FormData(); fd.append('productId', productId); fd.append('file', file);
    return this.http.post<any>(this.url('/documents/upload'), fd);
  }
}
