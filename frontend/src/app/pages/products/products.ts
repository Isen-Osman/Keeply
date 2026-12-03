import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Icon } from '../../ui/icon';

@Component({
  standalone: true, imports: [FormsModule, Icon],
  template: `
  <section class="flex flex-col gap-8">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <app-icon name="package" [size]="14" /> Inventory
        </span>
        <h1 class="mt-3 text-3xl font-extrabold tracking-tight">Products</h1>
        <p class="mt-1 text-sm text-base-content/60">Add products and keep documents and claims organized.</p>
      </div>
      <span class="badge badge-lg badge-outline badge-primary">{{products().length}} items</span>
    </header>

    <form #productForm="ngForm" novalidate class="rise rounded-[2rem] border border-white/60 bg-base-100/80 shadow-xl shadow-primary/5 backdrop-blur" (ngSubmit)="save()">
      <div class="p-6 sm:p-8">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-content shadow-lg shadow-primary/25">
              <app-icon [name]="editingId ? 'pencil' : 'plus'" [size]="20" />
            </span>
            <div>
              <h2 class="text-lg font-bold">{{ editingId ? 'Edit product' : 'Add a product' }}</h2>
              <p class="text-sm text-base-content/60">{{ editingId ? 'Update the details below.' : 'Keep your warranty info in one place.' }}</p>
            </div>
          </div>
          @if (editingId) {
            <button type="button" class="btn btn-sm btn-ghost gap-1.5 text-base-content/60 hover:text-error" (click)="cancel()">
              <app-icon name="x" [size]="16" /> Cancel
            </button>
          }
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label class="block">
            <span class="field-label">Name</span>
            <div class="relative">
              <app-icon name="tag" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input class="input w-full pl-10" [(ngModel)]="f.name" name="name" required placeholder="Name" />
            </div>
          </label>
          <label class="block">
            <span class="field-label">Store</span>
            <div class="relative">
              <app-icon name="store" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input class="input w-full pl-10" [(ngModel)]="f.store" name="store" required placeholder="Store" />
            </div>
          </label>
          <label class="block">
            <span class="field-label">Price</span>
            <div class="relative">
              <app-icon name="tag" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input class="input w-full pl-10" [(ngModel)]="f.price" name="price" type="number" min="0" placeholder="Price" />
            </div>
          </label>
          <label class="block">
            <span class="field-label">Purchased</span>
            <div class="relative">
              <app-icon name="calendar" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input class="input w-full pl-10" [(ngModel)]="f.purchaseDate" name="purchaseDate" type="date" required />
            </div>
          </label>
          <label class="block">
            <span class="field-label">Warranty months</span>
            <div class="relative">
              <app-icon name="clock" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input class="input w-full pl-10" [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" min="0" max="600" placeholder="Months" />
            </div>
          </label>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" class="btn btn-primary gap-2 shadow-lg shadow-primary/25">
            <app-icon [name]="editingId ? 'check' : 'plus'" [size]="18" />
            {{ editingId ? 'Save changes' : 'Add product' }}
          </button>
          @if (productForm.submitted && productForm.invalid) {
            <span class="text-sm text-error">Fill in name, store and purchase date.</span>
          }
          @if (saveError()) { <span class="text-sm text-error">{{saveError()}}</span> }
        </div>
      </div>
    </form>

    <div class="flex flex-col gap-4">
      @for (p of products(); track p.id) {
        @let st = warrantyState(p.warrantyExpirationDate);
        <div class="rise rounded-[1.75rem] border border-white/60 bg-base-100/80 shadow-sm backdrop-blur transition duration-300 hover:shadow-xl hover:shadow-primary/10">
          <div class="p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div class="flex min-w-0 items-center gap-4">
                <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/15 text-primary">
                  <app-icon name="package" [size]="24" />
                </span>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="truncate text-lg font-bold">{{p.name}}</h3>
                    <span class="badge badge-sm {{st.cls}}">{{st.label}}</span>
                  </div>
                  <p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-base-content/60">
                    <span class="inline-flex items-center gap-1"><app-icon name="store" [size]="14" /> {{p.store}}</span>
                    <span class="text-base-content/30">•</span>
                    <span class="inline-flex items-center gap-1"><app-icon name="shield" [size]="14" /> until {{p.warrantyExpirationDate}}</span>
                  </p>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <button class="btn btn-sm btn-ghost gap-1.5" (click)="edit(p)"><app-icon name="pencil" [size]="15" /> Edit</button>
                <button class="btn btn-sm gap-1.5" [class.btn-primary]="openDocsId === p.id" [class.btn-ghost]="openDocsId !== p.id" (click)="toggleDocs(p.id)"><app-icon name="file" [size]="15" /> Files</button>
                <button class="btn btn-sm gap-1.5" [class.btn-secondary]="openClaimsId === p.id" [class.btn-ghost]="openClaimsId !== p.id" (click)="toggleClaims(p.id)"><app-icon name="message" [size]="15" /> Claim</button>
                <button class="btn btn-sm btn-ghost gap-1.5 text-base-content/60 hover:text-error" (click)="del(p.id)"><app-icon name="trash" [size]="15" /> Delete</button>
              </div>
            </div>

            @if (openDocsId === p.id) {
              <div class="mt-5 rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4 sm:p-5">
                <div class="flex flex-col gap-3">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <p class="flex items-center gap-2 text-sm font-semibold"><app-icon name="file" [size]="16" /> Documents</p>
                    <label class="btn btn-sm btn-outline btn-primary gap-1.5">
                      <app-icon name="upload" [size]="15" /> Attach file
                      <input type="file" class="hidden" accept=".pdf,.jpg,.jpeg,.png,.txt" (change)="uploadDoc(p.id, $event)" />
                    </label>
                  </div>
                  @if (docError()) { <div class="alert alert-error py-2 text-sm">{{docError()}}</div> }
                  @for (d of (docsByProduct()[p.id] ?? []); track d.id) {
                    <div class="flex items-center justify-between gap-3 rounded-xl border border-base-300/60 bg-base-100 px-3 py-2">
                      <span class="flex min-w-0 items-center gap-2 text-sm"><app-icon name="file" [size]="16" class="text-primary" /> <span class="truncate">{{d.fileName}}</span></span>
                      <div class="flex shrink-0 gap-1">
                        <button class="btn btn-xs btn-ghost gap-1" (click)="downloadDoc(d)"><app-icon name="download" [size]="14" /> Download</button>
                        <button class="btn btn-xs btn-ghost text-base-content/60 hover:text-error" (click)="removeDoc(p.id, d.id)"><app-icon name="trash" [size]="14" /></button>
                      </div>
                    </div>
                  } @empty {
                    <p class="text-sm text-base-content/60">No documents yet.</p>
                  }
                </div>
              </div>
            }

            @if (openClaimsId === p.id) {
              <div class="mt-5 rounded-2xl border border-dashed border-secondary/30 bg-secondary/5 p-4 sm:p-5">
                <div class="flex flex-col gap-3">
                  <p class="flex items-center gap-2 text-sm font-semibold"><app-icon name="message" [size]="16" /> Claims</p>
                  <div class="flex flex-col gap-2 sm:flex-row">
                    <input class="input input-sm w-full" [(ngModel)]="claimDescription" (keyup.enter)="createClaim(p.id)" placeholder="Describe the issue..." />
                    <button class="btn btn-sm btn-primary shrink-0 gap-1.5" type="button" (click)="createClaim(p.id)"><app-icon name="plus" [size]="15" /> Open claim</button>
                  </div>
                  @if (claimError()) { <div class="alert alert-error py-2 text-sm">{{claimError()}}</div> }
                  @for (c of (claimsByProduct()[p.id] ?? []); track c.id) {
                    <div class="rounded-xl border border-base-300/60 bg-base-100 p-3">
                      <div class="flex flex-wrap items-start justify-between gap-3">
                        <div class="min-w-0 space-y-1">
                          <p class="truncate text-sm font-semibold">{{c.description}}</p>
                          <div class="flex flex-wrap items-center gap-2 text-xs text-base-content/60">
                            <span class="inline-flex items-center gap-1"><app-icon name="clock" [size]="13" /> {{c.createdAt}}</span>
                            <span class="badge badge-sm {{statusBadge(c.status)}}">{{c.status}}</span>
                          </div>
                        </div>
                        <div class="flex shrink-0 flex-wrap items-center gap-2">
                          <button class="btn btn-xs btn-ghost" (click)="showClaim(c.id)">Details</button>
                          <select class="select select-sm" [ngModel]="c.status" (ngModelChange)="changeStatus(c.id, $event)">
                            @for (s of statuses; track s) { <option [value]="s">{{s}}</option> }
                          </select>
                        </div>
                      </div>
                    </div>
                  } @empty {
                    <p class="text-sm text-base-content/60">No claims yet.</p>
                  }
                  @if (claimDetail(); as detail) {
                    <div class="rounded-xl border border-primary/30 bg-primary/5 p-4">
                      <div class="flex flex-wrap items-start justify-between gap-3">
                        <div class="space-y-1">
                          <p class="text-sm font-semibold">{{detail.description}}</p>
                          <div class="flex flex-wrap items-center gap-2 text-xs text-base-content/60">
                            <span class="badge badge-sm {{statusBadge(detail.status)}}">{{detail.status}}</span>
                            <span>{{detail.createdAt}}</span>
                          </div>
                        </div>
                        <button class="btn btn-xs btn-ghost gap-1" (click)="claimDetail.set(null)"><app-icon name="x" [size]="14" /> Close</button>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      } @empty {
        <div class="rounded-[2rem] border border-dashed border-base-300 bg-base-100/60 p-12 text-center">
          <span class="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-primary/10 text-primary"><app-icon name="package" [size]="30" /></span>
          <h3 class="mt-4 text-lg font-bold">No products yet</h3>
          <p class="mt-1 text-sm text-base-content/60">Add your first product using the form above.</p>
        </div>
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
  warrantyState(date: string): { label: string; cls: string } {
    if (!date) return { label: 'No warranty', cls: 'badge-ghost' };
    const days = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
    if (days < 0) return { label: 'Expired', cls: 'badge-error' };
    if (days <= 30) return { label: `${days}d left`, cls: 'badge-warning' };
    return { label: 'Active', cls: 'badge-success' };
  }
  statusBadge(status: string) {
    switch (status) {
      case 'Open': return 'badge-warning';
      case 'InProgress': return 'badge-info';
      case 'Resolved': return 'badge-success';
      case 'Rejected': return 'badge-error';
      default: return 'badge-ghost';
    }
  }
  private emptyForm() { return { name: '', store: '', price: 0, purchaseDate: new Date().toISOString().slice(0, 10), warrantyMonths: 12 }; }
}
