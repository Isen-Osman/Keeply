import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <section>
    <h2>Products</h2>
    <form #productForm="ngForm" novalidate class="card form-grid product-form" (ngSubmit)="save()">
      <div class="card-head">
        <div>
          <h3>{{ editingId ? 'Edit product' : 'Add a product' }}</h3>
          <p class="hint">{{ editingId ? 'Update the details below.' : 'Keep your warranty info in one place.' }}</p>
        </div>
        @if (editingId) {
          <button type="button" class="danger" (click)="cancel()">Cancel</button>
        }
      </div>
      <label class="field">Name
        <input [(ngModel)]="f.name" name="name" required placeholder="Name" />
      </label>
      <label class="field">Store
        <input [(ngModel)]="f.store" name="store" required placeholder="Store" />
      </label>
      <label class="field">Price
        <input [(ngModel)]="f.price" name="price" type="number" min="0" placeholder="Price" />
      </label>
      <label class="field">Purchased
        <input [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" required />
      </label>
      <label class="field">Months
        <input [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" min="0" max="600" placeholder="Months" />
      </label>
      <div class="form-actions">
        <button type="submit">{{ editingId ? 'Save changes' : 'Add product' }}</button>
      </div>
      @if (productForm.submitted && productForm.invalid) {
        <p class="error form-message">Fill in name, store and purchase date.</p>
      }
      @if (saveError()) { <p class="error form-message">{{saveError()}}</p> }
    </form>
    <div class="list">
      @for (p of products(); track p.id) {
        <div class="row">
          <div class="row-main">
            <strong>{{p.name}}</strong>
            <small>{{p.store}} · warranty until {{p.warrantyExpirationDate}}</small>
          </div>
          <div class="row-actions">
            <button (click)="edit(p)">Edit</button>
            <button (click)="toggleDocs(p.id)">Files</button>
            <button (click)="toggleClaims(p.id)">Claim</button>
            <button class="danger" (click)="del(p.id)">Delete</button>
          </div>
        </div>
        @if (openDocsId === p.id) {
          <div class="docs">
            <label class="upload">Attach file
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,.txt" (change)="uploadDoc(p.id, $event)" />
            </label>
            @if (docError()) { <p class="error">{{docError()}}</p> }
            @for (d of (docsByProduct()[p.id] ?? []); track d.id) {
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
        @if (openClaimsId === p.id) {
          <div class="docs">
            <label class="upload">Description
              <input [(ngModel)]="claimDescription" (keyup.enter)="createClaim(p.id)" placeholder="What is wrong?" />
            </label>
            <div class="form-actions">
              <button type="button" (click)="createClaim(p.id)">Open claim</button>
            </div>
            @if (claimError()) { <p class="error">{{claimError()}}</p> }
            @for (c of (claimsByProduct()[p.id] ?? []); track c.id) {
              <div class="doc-row">
                <div class="row-main">
                  <strong>{{c.description}}</strong>
                  <small>{{c.createdAt}} · {{c.status}}</small>
                </div>
                <div class="row-actions">
                  <button type="button" (click)="showClaim(c.id)">Details</button>
                  <select [ngModel]="c.status" (ngModelChange)="changeStatus(c.id, $event)">
                    @for (s of statuses; track s) { <option [value]="s">{{s}}</option> }
                  </select>
                </div>
              </div>
            } @empty {
              <p class="hint">No claims yet.</p>
            }
            @if (claimDetail(); as detail) {
              <div class="claim-detail">
                <div class="row-main">
                  <strong>{{detail.description}}</strong>
                  <small>{{detail.status}} · {{detail.createdAt}}</small>
                </div>
                <button type="button" class="danger" (click)="claimDetail.set(null)">Close</button>
              </div>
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
  products = signal<any[]>([]);
  f: any = this.emptyForm();
  editingId: string | null = null;
  saveError = signal('');
  docsByProduct = signal<Record<string, any[]>>({});
  openDocsId: string | null = null;
  docError = signal('');
  claimsByProduct = signal<Record<string, any[]>>({});
  openClaimsId: string | null = null;
  claimDescription = '';
  claimError = signal('');
  claimDetail = signal<any | null>(null);
  statuses = ['Open', 'InProgress', 'Resolved', 'Rejected'];

  ngOnInit() { this.load(); }
  load() { this.api.getProducts().subscribe(r => this.products.set(r)); }
  save() {
    const body = { ...this.f, name: this.f.name?.trim(), store: this.f.store?.trim() };
    if (!body.name || !body.store || !body.purchaseDate) return;
    this.saveError.set('');
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, body)
      : this.api.createProduct(body);
    request.subscribe({
      next: () => { this.cancel(); this.load(); },
      error: () => this.saveError.set('Could not save product.')
    });
  }
  edit(p: any) {
    this.saveError.set('');
    this.api.getProduct(p.id).subscribe({
      next: product => {
        this.editingId = product.id;
        this.f = {
          name: product.name,
          store: product.store,
          price: product.price,
          purchaseDate: product.purchaseDate,
          warrantyMonths: product.warrantyMonths,
        };
      },
      error: () => this.saveError.set('Could not load product.')
    });
  }
  cancel() {
    this.editingId = null;
    this.f = this.emptyForm();
  }
  del(id: string) {
    this.api.deleteProduct(id).subscribe(() => {
      if (this.editingId === id) this.cancel();
      if (this.openDocsId === id) this.openDocsId = null;
      if (this.openClaimsId === id) this.openClaimsId = null;
      const docs = { ...this.docsByProduct() };
      const claims = { ...this.claimsByProduct() };
      delete docs[id];
      delete claims[id];
      this.docsByProduct.set(docs);
      this.claimsByProduct.set(claims);
      this.load();
    });
  }
  toggleDocs(id: string) {
    if (this.openDocsId === id) {
      this.openDocsId = null;
      return;
    }
    this.openDocsId = id;
    this.docError.set('');
    this.loadDocs(id);
  }
  loadDocs(id: string) {
    this.api.getDocuments(id).subscribe(r => this.docsByProduct.update(d => ({ ...d, [id]: r })));
  }
  uploadDoc(productId: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.docError.set('');
    this.api.uploadDocument(productId, file).subscribe({
      next: () => { input.value = ''; this.loadDocs(productId); },
      error: () => { input.value = ''; this.docError.set('Upload failed'); }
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
  toggleClaims(id: string) {
    if (this.openClaimsId === id) {
      this.openClaimsId = null;
      this.claimDetail.set(null);
      return;
    }
    this.openClaimsId = id;
    this.claimDescription = '';
    this.claimError.set('');
    this.claimDetail.set(null);
    this.loadClaims();
  }
  loadClaims() {
    this.api.getClaims().subscribe(r => {
      const grouped: Record<string, any[]> = {};
      for (const claim of r) {
        (grouped[claim.productId] ??= []).push(claim);
      }
      this.claimsByProduct.set(grouped);
    });
  }
  showClaim(id: string) {
    this.claimError.set('');
    this.api.getClaim(id).subscribe({
      next: claim => this.claimDetail.set(claim),
      error: () => this.claimError.set('Could not load claim details.')
    });
  }
  createClaim(productId: string) {
    const description = this.claimDescription.trim();
    if (!description) return;
    this.claimError.set('');
    this.api.createClaim({ productId, description }).subscribe({
      next: () => { this.claimDescription = ''; this.loadClaims(); },
      error: () => this.claimError.set('Claim failed')
    });
  }
  changeStatus(claimId: string, status: string) {
    this.api.updateClaimStatus(claimId, status).subscribe({
      next: () => this.loadClaims(),
      error: () => this.claimError.set('Status update failed')
    });
  }
  private emptyForm() { return { name: '', store: '', price: 0, purchaseDate: new Date().toISOString().slice(0, 10), warrantyMonths: 12 }; }
}
