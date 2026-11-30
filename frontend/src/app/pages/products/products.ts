import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <section>
    <h2>Products</h2>
    <form class="card form-grid product-form" (ngSubmit)="save()">
      <label>Name
        <input [(ngModel)]="f.name" name="name" required placeholder="Name" />
      </label>
      <label>Store
        <input [(ngModel)]="f.store" name="store" required placeholder="Store" />
      </label>
      <label>Price
        <input [(ngModel)]="f.price" name="price" type="number" min="0" placeholder="Price" />
      </label>
      <label>Purchased
        <input [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" required />
      </label>
      <label>Months
        <input [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" min="0" max="600" placeholder="Months" />
      </label>
      <div class="form-actions">
        <button type="submit">{{ editingId ? 'Save changes' : 'Add product' }}</button>
        @if (editingId) {
          <button type="button" class="danger" (click)="cancel()">Cancel</button>
        }
      </div>
    </form>
    <div class="list">
      @for (p of products; track p.id) {
        <div class="row">
          <div class="row-main">
            <strong>{{p.name}}</strong>
            <small>{{p.store}} · warranty until {{p.warrantyExpirationDate}}</small>
          </div>
          <div class="row-actions">
            <button (click)="edit(p)">Edit</button>
            <button (click)="toggleDocs(p.id)">Files</button>
            <button class="danger" (click)="del(p.id)">Delete</button>
          </div>
        </div>
        @if (openDocsId === p.id) {
          <div class="docs">
            <label class="upload">Attach file
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,.txt" (change)="uploadDoc(p.id, $event)" />
            </label>
            @if (docError) { <p class="error">{{docError}}</p> }
            @for (d of (docsByProduct[p.id] ?? []); track d.id) {
              <div class="doc-row">
                <span>{{d.fileName}}</span>
                <div class="row-actions">
                  <button (click)="downloadDoc(d)">Download</button>
                  <button class="danger" (click)="removeDoc(p.id, d.id)">Delete</button>
                </div>
              </div>
            } @empty {
              <p class="hint">No documents yet.</p>
            }
          </div>
        }
      } @empty {
        <p class="hint">No products yet.</p>
      }
    </div>
  </section>`
})
export class ProductsPage implements OnInit {
  private api = inject(ApiService);
  products: any[] = [];
  f: any = this.emptyForm();
  editingId: string | null = null;
  docsByProduct: Record<string, any[]> = {};
  openDocsId: string | null = null;
  docError = '';

  ngOnInit() { this.load(); }
  load() { this.api.getProducts().subscribe(r => this.products = r); }
  save() {
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, this.f)
      : this.api.createProduct(this.f);
    request.subscribe(() => { this.cancel(); this.load(); });
  }
  edit(p: any) {
    this.editingId = p.id;
    this.f = {
      name: p.name,
      store: p.store,
      price: p.price,
      purchaseDate: p.purchaseDate,
      warrantyMonths: p.warrantyMonths,
    };
  }
  cancel() {
    this.editingId = null;
    this.f = this.emptyForm();
  }
  del(id: string) {
    this.api.deleteProduct(id).subscribe(() => {
      if (this.editingId === id) this.cancel();
      if (this.openDocsId === id) this.openDocsId = null;
      delete this.docsByProduct[id];
      this.load();
    });
  }
  toggleDocs(id: string) {
    if (this.openDocsId === id) {
      this.openDocsId = null;
      return;
    }
    this.openDocsId = id;
    this.docError = '';
    this.loadDocs(id);
  }
  loadDocs(id: string) {
    this.api.getDocuments(id).subscribe(r => this.docsByProduct[id] = r);
  }
  uploadDoc(productId: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.docError = '';
    this.api.uploadDocument(productId, file).subscribe({
      next: () => { input.value = ''; this.loadDocs(productId); },
      error: () => { input.value = ''; this.docError = 'Upload failed'; }
    });
  }
  downloadDoc(doc: any) {
    this.api.downloadDocument(doc.id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });
  }
  removeDoc(productId: string, docId: string) {
    this.api.deleteDocument(docId).subscribe(() => this.loadDocs(productId));
  }
  private emptyForm() { return { name: '', store: '', price: 0, purchaseDate: '', warrantyMonths: 12 }; }
}
