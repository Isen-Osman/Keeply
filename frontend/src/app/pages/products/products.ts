import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ConfirmService } from '../../core/confirm.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../ui/icon';
import { NiceDatePipe, PricePipe } from '../../ui/format.pipes';

@Component({
  standalone: true, imports: [FormsModule, Icon, NiceDatePipe, PricePipe],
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
      <div class="flex items-center gap-3">
        <span class="badge badge-lg badge-outline badge-primary">{{filtered().length}} items</span>
        <button class="btn btn-primary gap-2 shadow-lg shadow-primary/25" (click)="openCreate()">
          <app-icon name="plus" [size]="18" /> Add product
        </button>
      </div>
    </header>

    <div class="rise flex flex-col gap-3 rounded-2xl border border-base-content/10 bg-base-100/80 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
      <label class="relative flex-1">
        <span class="sr-only">Search products</span>
        <app-icon name="search" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input class="input input-sm w-full pl-10" [value]="search()" (input)="onSearch($any($event.target).value)" placeholder="Search by name or store..." />
      </label>
      <label class="flex items-center gap-2 text-sm">
        <span class="text-base-content/50">Sort</span>
        <select class="select select-sm" [value]="sort()" (change)="onSort($any($event.target).value)" aria-label="Sort products">
          <option value="newest">Newest</option>
          <option value="name">Name</option>
          <option value="expiry">Expiry</option>
        </select>
      </label>
    </div>

    <div class="flex flex-col gap-4">
      @if (loading()) {
        <div class="flex flex-col gap-4" aria-hidden="true">
          @for (i of [1, 2, 3]; track i) {
            <div class="rounded-[1.75rem] border border-base-content/10 bg-base-100/80 p-5 shadow-sm sm:p-6">
              <div class="flex items-center gap-4">
                <div class="skeleton h-12 w-12 rounded-2xl"></div>
                <div class="flex-1 space-y-2">
                  <div class="skeleton h-4 w-40"></div>
                  <div class="skeleton h-3 w-64"></div>
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        @for (p of visible(); track p.id) {
          @let st = warrantyState(p.warrantyExpirationDate);
          <div class="rise rounded-[1.75rem] border border-base-content/10 bg-base-100/80 shadow-sm backdrop-blur transition duration-300 hover:shadow-xl hover:shadow-primary/10">
            <div class="p-5 sm:p-6">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div class="flex min-w-0 items-center gap-4">
                  @if (imageByProduct()[p.id]; as img) {
                    <img [src]="img" [alt]="p.name" class="h-12 w-12 shrink-0 rounded-2xl object-cover ring-1 ring-base-content/10" />
                  } @else {
                    <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/15 text-primary">
                      <app-icon name="package" [size]="24" />
                    </span>
                  }
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="truncate text-lg font-bold">{{p.name}}</h3>
                      <span class="badge badge-sm {{st.cls}}">{{st.label}}</span>
                    </div>
                    <p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-base-content/60">
                      <span class="inline-flex items-center gap-1"><app-icon name="store" [size]="14" /> {{p.store}}</span>
                      <span class="text-base-content/30">•</span>
                      <span class="inline-flex items-center gap-1"><app-icon name="tag" [size]="14" /> {{ p.price | price }}</span>
                      <span class="text-base-content/30">•</span>
                      <span class="inline-flex items-center gap-1"><app-icon name="shield" [size]="14" /> until {{ p.warrantyExpirationDate | niceDate }}</span>
                    </p>
                  </div>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button class="btn btn-sm btn-ghost gap-1.5" (click)="edit(p)"><app-icon name="pencil" [size]="15" /> Edit</button>
                  <label class="btn btn-sm btn-ghost gap-1.5" [class.btn-disabled]="photoBusy() === p.id">
                    @if (photoBusy() === p.id) { <span class="loading loading-spinner loading-xs"></span> } @else { <app-icon name="image" [size]="15" /> }
                    Photo
                    <input type="file" class="hidden" accept="image/png,image/jpeg" (change)="uploadPhoto(p.id, $event)" />
                  </label>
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
                        @if (uploading()) { <span class="loading loading-spinner loading-xs"></span> } @else { <app-icon name="upload" [size]="15" /> }
                        Attach file
                        <input type="file" class="hidden" accept=".pdf,.jpg,.jpeg,.png,.txt" (change)="uploadDoc(p.id, $event)" />
                      </label>
                    </div>
                    @if (docError()) { <div class="alert alert-error py-2 text-sm">{{docError()}}</div> }
                    @for (d of (docsByProduct()[p.id] ?? []); track d.id) {
                      <div class="flex items-center justify-between gap-3 rounded-xl border border-base-content/10 bg-base-100 px-3 py-2">
                        <span class="flex min-w-0 items-center gap-2 text-sm"><app-icon name="file" [size]="16" class="text-primary" /> <span class="truncate">{{d.fileName}}</span></span>
                        <div class="flex shrink-0 gap-1">
                          <button class="btn btn-xs btn-ghost gap-1" (click)="downloadDoc(d)"><app-icon name="download" [size]="14" /> Download</button>
                          <button class="btn btn-xs btn-ghost text-base-content/60 hover:text-error" (click)="removeDoc(p.id, d.id)" aria-label="Delete document"><app-icon name="trash" [size]="14" /></button>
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
                      <button class="btn btn-sm btn-primary shrink-0 gap-1.5" type="button" [disabled]="claimBusy()" (click)="createClaim(p.id)">
                        @if (claimBusy()) { <span class="loading loading-spinner loading-xs"></span> } @else { <app-icon name="plus" [size]="15" /> }
                        Open claim
                      </button>
                    </div>
                    @if (claimError()) { <div class="alert alert-error py-2 text-sm">{{claimError()}}</div> }
                    @for (c of (claimsByProduct()[p.id] ?? []); track c.id) {
                      <div class="rounded-xl border border-base-content/10 bg-base-100 p-3">
                        <div class="flex flex-wrap items-start justify-between gap-3">
                          <div class="min-w-0 space-y-1">
                            <p class="truncate text-sm font-semibold">{{c.description}}</p>
                            <div class="flex flex-wrap items-center gap-2 text-xs text-base-content/60">
                              <span class="inline-flex items-center gap-1"><app-icon name="clock" [size]="13" /> {{ c.createdAt | niceDate }}</span>
                              <span class="badge badge-sm {{statusBadge(c.status)}}">{{c.status}}</span>
                            </div>
                          </div>
                          <div class="flex shrink-0 flex-wrap items-center gap-2">
                            <button class="btn btn-xs btn-ghost" (click)="showClaim(c.id)">Details</button>
                            <select class="select select-sm" [ngModel]="c.status" (ngModelChange)="changeStatus(c.id, $event)" aria-label="Claim status">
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
                              <span>{{ detail.createdAt | niceDate }}</span>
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
          <div class="rounded-[2rem] border border-dashed border-base-content/10 bg-base-100/60 p-12 text-center">
            <span class="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-primary/10 text-primary"><app-icon name="package" [size]="30" /></span>
            @if (search()) {
              <h3 class="mt-4 text-lg font-bold">No products match "{{search()}}"</h3>
              <p class="mt-1 text-sm text-base-content/60">Try a different search term.</p>
              <button class="btn btn-ghost btn-sm mt-4" (click)="onSearch('')">Clear search</button>
            } @else {
              <h3 class="mt-4 text-lg font-bold">No products yet</h3>
              <p class="mt-1 text-sm text-base-content/60">Add your first product to start tracking warranties.</p>
              <button class="btn btn-primary btn-sm mt-4 gap-1.5" (click)="openCreate()"><app-icon name="plus" [size]="16" /> Add product</button>
            }
          </div>
        }

        @if (totalPages() > 1) {
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-content/10 bg-base-100/80 px-4 py-3 shadow-sm backdrop-blur">
            <span class="text-sm text-base-content/60">Page {{page()}} of {{totalPages()}}</span>
            <div class="flex gap-2">
              <button class="btn btn-sm btn-ghost gap-1" [disabled]="page() === 1" (click)="prevPage()"><app-icon name="chevron-left" [size]="15" /> Prev</button>
              <button class="btn btn-sm btn-ghost gap-1" [disabled]="page() === totalPages()" (click)="nextPage()">Next <app-icon name="chevron-right" [size]="15" /></button>
            </div>
          </div>
        }
      }
    </div>
  </section>

  @if (formOpen()) {
    <div
      class="fixed inset-0 z-50 flex items-end justify-center bg-base-content/40 backdrop-blur-sm sm:items-center sm:p-4"
      (click)="cancel()"
      (document:keydown.escape)="cancel()"
      role="presentation"
    >
      <div
        class="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] border border-base-content/10 bg-base-100 shadow-2xl sm:rounded-[2rem]"
        (click)="$event.stopPropagation()"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
      >
        <form #productForm="ngForm" novalidate (ngSubmit)="save()">
          <div class="flex items-start justify-between gap-3 border-b border-base-content/10 p-5 sm:p-6">
            <div class="flex items-center gap-3">
              <span class="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-content shadow-lg shadow-primary/25">
                <app-icon [name]="editingId ? 'pencil' : 'plus'" [size]="20" />
              </span>
              <div>
                <h2 id="product-form-title" class="text-lg font-bold">{{ editingId ? 'Edit product' : 'Add a product' }}</h2>
                <p class="text-sm text-base-content/60">{{ editingId ? 'Update the details below.' : 'Keep your warranty info in one place.' }}</p>
              </div>
            </div>
            <button type="button" class="btn btn-ghost btn-circle btn-sm" (click)="cancel()" aria-label="Close dialog"><app-icon name="x" [size]="18" /></button>
          </div>

          <div class="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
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
            <label class="block sm:col-span-2">
              <span class="field-label">Warranty months</span>
              <div class="relative">
                <app-icon name="clock" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input class="input w-full pl-10" [(ngModel)]="f.warrantyMonths" name="warrantyMonths" type="number" min="0" max="600" placeholder="Months" />
              </div>
            </label>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-base-content/10 p-5 sm:p-6">
            <div class="text-sm">
              @if (productForm.submitted && productForm.invalid) {
                <span class="text-error">Fill in name, store and purchase date.</span>
              }
              @if (saveError()) { <span class="text-error">{{saveError()}}</span> }
            </div>
            <div class="flex gap-2">
              <button type="button" class="btn btn-ghost" (click)="cancel()">Cancel</button>
              <button type="submit" class="btn btn-primary gap-2 shadow-lg shadow-primary/25" [disabled]="saving()">
                @if (saving()) { <span class="loading loading-spinner loading-xs"></span> } @else { <app-icon name="check" [size]="18" /> }
                {{ editingId ? 'Save changes' : 'Add product' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  }`
})
export class ProductsPage implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  products = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  formOpen = signal(false);
  f: any = this.emptyForm();
  editingId: string | null = null;
  saveError = signal('');
  docsByProduct = signal<Record<string, any[]>>({});
  openDocsId: string | null = null;
  docError = signal('');
  uploading = signal(false);
  photoBusy = signal<string | null>(null);
  imageByProduct = signal<Record<string, string>>({});
  private objectUrls: string[] = [];
  claimsByProduct = signal<Record<string, any[]>>({});
  openClaimsId: string | null = null;
  claimDescription = '';
  claimError = signal('');
  claimBusy = signal(false);
  claimDetail = signal<any | null>(null);
  statuses = ['Open', 'InProgress', 'Resolved', 'Rejected'];

  search = signal('');
  sort = signal<'newest' | 'name' | 'expiry'>('newest');
  page = signal(1);
  readonly pageSize = 6;

  filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    let list = this.products();
    if (query) {
      list = list.filter(p =>
        (p.name ?? '').toLowerCase().includes(query) ||
        (p.store ?? '').toLowerCase().includes(query));
    }
    const sorted = [...list];
    if (this.sort() === 'name') {
      sorted.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
    } else if (this.sort() === 'expiry') {
      sorted.sort((a, b) => new Date(a.warrantyExpirationDate ?? 0).getTime() - new Date(b.warrantyExpirationDate ?? 0).getTime());
    } else {
      sorted.sort((a, b) => new Date(b.purchaseDate ?? 0).getTime() - new Date(a.purchaseDate ?? 0).getTime());
    }
    return sorted;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getProducts().subscribe({
      next: r => {
        this.products.set(r);
        this.loading.set(false);
        this.page.set(Math.min(this.page(), Math.max(1, Math.ceil(r.length / this.pageSize))));
        this.loadImages();
      },
      error: () => { this.loading.set(false); this.toast.show('Could not load products.', 'error'); }
    });
  }

  openCreate() {
    this.editingId = null;
    this.f = this.emptyForm();
    this.saveError.set('');
    this.formOpen.set(true);
  }

  save() {
    const body = { ...this.f, name: this.f.name?.trim(), store: this.f.store?.trim() };
    if (!body.name || !body.store || !body.purchaseDate) return;
    this.saveError.set('');
    this.saving.set(true);
    const request = this.editingId
      ? this.api.updateProduct(this.editingId, body)
      : this.api.createProduct(body);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.show(this.editingId ? 'Product updated.' : 'Product added.');
        this.cancel();
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.saveError.set('Could not save product.');
        this.toast.show('Could not save product.', 'error');
      }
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
        this.formOpen.set(true);
      },
      error: () => {
        this.saveError.set('Could not load product.');
        this.toast.show('Could not load product.', 'error');
      }
    });
  }

  cancel() {
    this.editingId = null;
    this.f = this.emptyForm();
    this.saveError.set('');
    this.formOpen.set(false);
  }

  async del(id: string) {
    const ok = await this.confirm.ask({
      title: 'Delete product?',
      message: 'This removes the product, its documents and claims. This cannot be undone.',
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.deleteProduct(id).subscribe({
      next: () => {
        if (this.editingId === id) this.cancel();
        if (this.openDocsId === id) this.openDocsId = null;
        if (this.openClaimsId === id) this.openClaimsId = null;
        const docs = { ...this.docsByProduct() };
        const claims = { ...this.claimsByProduct() };
        delete docs[id];
        delete claims[id];
        this.docsByProduct.set(docs);
        this.claimsByProduct.set(claims);
        this.removeImage(id);
        this.toast.show('Product deleted.');
        this.load();
      },
      error: () => this.toast.show('Could not delete product.', 'error')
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
    this.uploading.set(true);
    this.api.uploadDocument(productId, file).subscribe({
      next: () => {
        this.uploading.set(false);
        input.value = '';
        this.loadDocs(productId);
        this.loadImages(true);
        this.toast.show('Document uploaded.');
      },
      error: () => {
        this.uploading.set(false);
        input.value = '';
        this.docError.set('Upload failed');
        this.toast.show('Upload failed.', 'error');
      }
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
    this.api.deleteDocument(docId).subscribe(() => {
      this.loadDocs(productId);
      this.loadImages(true);
      this.toast.show('Document deleted.');
    });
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
      error: () => {
        this.claimError.set('Could not load claim details.');
        this.toast.show('Could not load claim details.', 'error');
      }
    });
  }

  createClaim(productId: string) {
    const description = this.claimDescription.trim();
    if (!description) return;
    this.claimError.set('');
    this.claimBusy.set(true);
    this.api.createClaim({ productId, description }).subscribe({
      next: () => {
        this.claimBusy.set(false);
        this.claimDescription = '';
        this.loadClaims();
        this.toast.show('Claim opened.');
      },
      error: () => {
        this.claimBusy.set(false);
        this.claimError.set('Claim failed');
        this.toast.show('Could not open claim.', 'error');
      }
    });
  }

  changeStatus(claimId: string, status: string) {
    this.api.updateClaimStatus(claimId, status).subscribe({
      next: () => { this.loadClaims(); this.toast.show('Claim status updated.'); },
      error: () => {
        this.claimError.set('Status update failed');
        this.toast.show('Could not update status.', 'error');
      }
    });
  }

  onSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }

  onSort(value: string) {
    this.sort.set(value === 'name' || value === 'expiry' ? value : 'newest');
    this.page.set(1);
  }

  prevPage() { this.page.update(p => Math.max(1, p - 1)); }
  nextPage() { this.page.update(p => Math.min(this.totalPages(), p + 1)); }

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

  loadImages(reset = false) {
    if (reset) this.clearImages();
    this.api.getAllDocuments().subscribe({
      next: docs => {
        const covers: Record<string, any> = {};
        for (const d of docs) {
          if (!this.isImage(d.fileName)) continue;
          const current = covers[d.productId];
          if (!current || new Date(d.uploadedAt).getTime() > new Date(current.uploadedAt).getTime()) {
            covers[d.productId] = d;
          }
        }
        const loaded = this.imageByProduct();
        for (const [productId, doc] of Object.entries(covers)) {
          if (loaded[productId]) continue;
          this.api.downloadDocument(doc.id).subscribe(blob => {
            const url = URL.createObjectURL(blob);
            this.objectUrls.push(url);
            this.imageByProduct.update(map => ({ ...map, [productId]: url }));
          });
        }
      },
    });
  }

  uploadPhoto(productId: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.toast.show('Please choose an image file.', 'error');
      input.value = '';
      return;
    }
    this.photoBusy.set(productId);
    this.api.uploadDocument(productId, file).subscribe({
      next: () => {
        this.photoBusy.set(null);
        input.value = '';
        this.loadDocs(productId);
        this.loadImages(true);
        this.toast.show('Photo updated.');
      },
      error: () => {
        this.photoBusy.set(null);
        input.value = '';
        this.toast.show('Could not upload photo.', 'error');
      },
    });
  }

  private isImage(name: string) {
    return /\.(jpe?g|png)$/i.test(name ?? '');
  }

  private removeImage(productId: string) {
    const url = this.imageByProduct()[productId];
    if (url) URL.revokeObjectURL(url);
    const map = { ...this.imageByProduct() };
    delete map[productId];
    this.imageByProduct.set(map);
  }

  private clearImages() {
    for (const url of this.objectUrls) URL.revokeObjectURL(url);
    this.objectUrls = [];
    this.imageByProduct.set({});
  }

  ngOnDestroy() {
    this.clearImages();
  }

  private emptyForm() { return { name: '', store: '', price: 0, purchaseDate: new Date().toISOString().slice(0, 10), warrantyMonths: 12 }; }
}
