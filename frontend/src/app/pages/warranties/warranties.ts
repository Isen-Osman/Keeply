import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../ui/icon';
import { NiceDatePipe } from '../../ui/format.pipes';

@Component({
  standalone: true, imports: [FormsModule, RouterLink, Icon, NiceDatePipe],
  template: `
  <section class="flex flex-col gap-8">
    <header>
      <span class="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">
        <app-icon name="shield-check" [size]="14" /> Coverage
      </span>
      <h1 class="mt-3 text-3xl font-extrabold tracking-tight">Warranties</h1>
      <p class="mt-1 text-sm text-base-content/60">Check what is active, expiring soon or already expired.</p>
    </header>

    <div class="rise rounded-[2rem] border border-base-content/10 bg-base-100/80 shadow-xl shadow-primary/5 backdrop-blur">
      <div class="p-6 sm:p-8">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-secondary to-primary text-primary-content shadow-lg shadow-secondary/25">
            <app-icon name="shield" [size]="20" />
          </span>
          <div>
            <h2 class="text-lg font-bold">Warranty overview</h2>
            <p class="text-sm text-base-content/60">Filter, search and sort your warranties.</p>
          </div>
        </div>
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
          <label class="block">
            <span class="field-label">View</span>
            <div class="relative">
              <app-icon name="shield-check" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <select class="select w-full pl-10" [(ngModel)]="filter" name="filter" (ngModelChange)="changeFilter()">
                <option value="all">All</option>
                <option value="expiring">Expiring</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </label>
          @if (filter === 'expiring') {
            <label class="block">
              <span class="field-label">Days</span>
              <div class="relative">
                <app-icon name="clock" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input class="input w-full pl-10" [(ngModel)]="days" name="days" type="number" min="1" max="365" (ngModelChange)="load()" />
              </div>
            </label>
          }
        </div>
        @if (error()) { <div class="alert alert-error mt-4 text-sm">{{error()}}</div> }
      </div>
    </div>

    <div class="flex flex-col gap-3 rounded-2xl border border-base-content/10 bg-base-100/80 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
      <label class="relative flex-1">
        <span class="sr-only">Search warranties</span>
        <app-icon name="search" [size]="16" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input class="input input-sm w-full pl-10" [value]="search()" (input)="onSearch($any($event.target).value)" placeholder="Search by product or store..." />
      </label>
      <label class="flex items-center gap-2 text-sm">
        <span class="text-base-content/50">Sort</span>
        <select class="select select-sm" [value]="sort()" (change)="onSort($any($event.target).value)" aria-label="Sort warranties">
          <option value="expiry">Expiry</option>
          <option value="name">Name</option>
          <option value="purchased">Purchased</option>
        </select>
      </label>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      @if (loading()) {
        @for (i of [1, 2, 3, 4]; track i) {
          <div class="rounded-[1.75rem] border border-base-content/10 bg-base-100/80 p-5 shadow-sm sm:p-6" aria-hidden="true">
            <div class="flex items-start justify-between">
              <div class="skeleton h-12 w-12 rounded-2xl"></div>
              <div class="skeleton h-5 w-16 rounded-full"></div>
            </div>
            <div class="skeleton mt-4 h-5 w-40"></div>
            <div class="skeleton mt-2 h-3 w-28"></div>
            <div class="mt-4 grid grid-cols-2 gap-2">
              <div class="skeleton h-16 rounded-xl"></div>
              <div class="skeleton h-16 rounded-xl"></div>
            </div>
          </div>
        }
      } @else {
        @for (w of visible(); track w.productId) {
          @let st = warrantyState(w.warrantyExpirationDate);
          <div class="rise rounded-[1.75rem] border border-base-content/10 bg-base-100/80 p-5 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 sm:p-6">
            <div class="flex items-start justify-between gap-3">
              <span class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/15 text-primary">
                <app-icon name="shield-check" [size]="24" />
              </span>
              <span class="badge badge-sm {{st.cls}}">{{st.label}}</span>
            </div>
            <h3 class="mt-4 truncate text-lg font-bold">{{w.productName}}</h3>
            <p class="mt-1 flex items-center gap-1.5 text-sm text-base-content/60"><app-icon name="store" [size]="14" /> {{w.store}}</p>
            <div class="mt-4 grid grid-cols-2 gap-2">
              <div class="rounded-xl bg-base-200/70 p-3">
                <p class="flex items-center gap-1 text-xs text-base-content/50"><app-icon name="calendar" [size]="12" /> Purchased</p>
                <p class="mt-0.5 text-sm font-semibold">{{ w.purchaseDate | niceDate }}</p>
              </div>
              <div class="rounded-xl bg-base-200/70 p-3">
                <p class="flex items-center gap-1 text-xs text-base-content/50"><app-icon name="shield" [size]="12" /> Expires</p>
                <p class="mt-0.5 text-sm font-semibold">{{ w.warrantyExpirationDate | niceDate }}</p>
              </div>
            </div>
            <button class="btn btn-sm btn-outline btn-primary mt-4 w-full gap-1.5" (click)="select(w.productId)">
              Details <app-icon name="chevron-right" [size]="15" />
            </button>
          </div>
        } @empty {
          <div class="rounded-[2rem] border border-dashed border-base-content/10 bg-base-100/60 p-12 text-center md:col-span-2">
            <span class="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-secondary/10 text-secondary"><app-icon name="shield" [size]="30" /></span>
            @if (search()) {
              <h3 class="mt-4 text-lg font-bold">No warranties match "{{search()}}"</h3>
              <p class="mt-1 text-sm text-base-content/60">Try a different search term.</p>
              <button class="btn btn-ghost btn-sm mt-4" (click)="onSearch('')">Clear search</button>
            } @else if (filter !== 'all') {
              <h3 class="mt-4 text-lg font-bold">No warranties in this view</h3>
              <p class="mt-1 text-sm text-base-content/60">Try switching back to all warranties.</p>
              <button class="btn btn-ghost btn-sm mt-4" (click)="filter = 'all'; changeFilter()">Show all</button>
            } @else {
              <h3 class="mt-4 text-lg font-bold">No warranties yet</h3>
              <p class="mt-1 text-sm text-base-content/60">Add a product to start tracking its warranty.</p>
              <a routerLink="/products" class="btn btn-primary btn-sm mt-4 gap-1.5"><app-icon name="plus" [size]="16" /> Add product</a>
            }
          </div>
        }

        @if (totalPages() > 1) {
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-content/10 bg-base-100/80 px-4 py-3 shadow-sm backdrop-blur md:col-span-2">
            <span class="text-sm text-base-content/60">Page {{page()}} of {{totalPages()}}</span>
            <div class="flex gap-2">
              <button class="btn btn-sm btn-ghost gap-1" [disabled]="page() === 1" (click)="prevPage()"><app-icon name="chevron-left" [size]="15" /> Prev</button>
              <button class="btn btn-sm btn-ghost gap-1" [disabled]="page() === totalPages()" (click)="nextPage()">Next <app-icon name="chevron-right" [size]="15" /></button>
            </div>
          </div>
        }
      }
    </div>

    @if (detail(); as d) {
      <div class="rise overflow-hidden rounded-[2rem] border border-base-content/10 bg-base-100/80 shadow-2xl shadow-primary/10 backdrop-blur">
        <div class="relative overflow-hidden bg-gradient-to-br from-primary to-secondary p-6 text-primary-content sm:p-8">
          <div class="pointer-events-none absolute -right-12 -top-16 h-48 w-48 animate-blob rounded-full bg-white/15 blur-2xl"></div>
          <div class="relative flex flex-wrap items-start justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                <app-icon name="shield-check" [size]="14" /> Warranty details
              </span>
              <h3 class="mt-3 text-2xl font-extrabold">{{d.productName}}</h3>
            </div>
            <button type="button" class="btn btn-sm gap-1 border-0 bg-white/15 text-primary-content hover:bg-white/25" (click)="detail.set(null)">
              <app-icon name="x" [size]="15" /> Close
            </button>
          </div>
        </div>
        <dl class="grid gap-3 p-6 sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          <div class="rounded-2xl bg-base-200/70 p-4">
            <dt class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-base-content/50"><app-icon name="store" [size]="14" /> Store</dt>
            <dd class="mt-1.5 font-semibold">{{d.store}}</dd>
          </div>
          <div class="rounded-2xl bg-base-200/70 p-4">
            <dt class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-base-content/50"><app-icon name="calendar" [size]="14" /> Purchased</dt>
            <dd class="mt-1.5 font-semibold">{{ d.purchaseDate | niceDate }}</dd>
          </div>
          <div class="rounded-2xl bg-base-200/70 p-4">
            <dt class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-base-content/50"><app-icon name="clock" [size]="14" /> Months</dt>
            <dd class="mt-1.5 font-semibold">{{d.warrantyMonths}}</dd>
          </div>
          <div class="rounded-2xl bg-base-200/70 p-4">
            <dt class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-base-content/50"><app-icon name="shield" [size]="14" /> Expires</dt>
            <dd class="mt-1.5 font-semibold">{{ d.warrantyExpirationDate | niceDate }}</dd>
          </div>
        </dl>
      </div>
    }
  </section>`
})
export class WarrantiesPage implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  warranties = signal<any[]>([]);
  loading = signal(true);
  filter: 'all' | 'expiring' | 'expired' = 'all';
  days = 30;
  detail = signal<any | null>(null);
  error = signal('');

  search = signal('');
  sort = signal<'expiry' | 'name' | 'purchased'>('expiry');
  page = signal(1);
  readonly pageSize = 6;

  filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    let list = this.warranties();
    if (query) {
      list = list.filter(w =>
        (w.productName ?? '').toLowerCase().includes(query) ||
        (w.store ?? '').toLowerCase().includes(query));
    }
    const sorted = [...list];
    if (this.sort() === 'name') {
      sorted.sort((a, b) => (a.productName ?? '').localeCompare(b.productName ?? ''));
    } else if (this.sort() === 'purchased') {
      sorted.sort((a, b) => new Date(b.purchaseDate ?? 0).getTime() - new Date(a.purchaseDate ?? 0).getTime());
    } else {
      sorted.sort((a, b) => new Date(a.warrantyExpirationDate ?? 0).getTime() - new Date(b.warrantyExpirationDate ?? 0).getTime());
    }
    return sorted;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  ngOnInit() { this.load(); }

  changeFilter() {
    this.detail.set(null);
    this.page.set(1);
    this.load();
  }

  load() {
    this.error.set('');
    this.loading.set(true);
    const days = Number(this.days) > 0 ? Number(this.days) : 30;
    const request = this.filter === 'expiring'
      ? this.api.getExpiring(days)
      : this.filter === 'expired'
        ? this.api.getExpired()
        : this.api.getWarranties();
    request.subscribe({
      next: r => {
        this.warranties.set(r);
        this.loading.set(false);
        this.page.set(Math.min(this.page(), Math.max(1, Math.ceil(r.length / this.pageSize))));
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load warranties.');
        this.toast.show('Could not load warranties.', 'error');
      }
    });
  }

  select(id: string) {
    this.error.set('');
    this.api.getWarranty(id).subscribe({
      next: r => this.detail.set(r),
      error: () => {
        this.error.set('Could not load warranty details.');
        this.toast.show('Could not load warranty details.', 'error');
      }
    });
  }

  onSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }

  onSort(value: string) {
    this.sort.set(value === 'name' || value === 'purchased' ? value : 'expiry');
    this.page.set(1);
  }

  prevPage() { this.page.update(p => Math.max(1, p - 1)); }
  nextPage() { this.page.update(p => Math.min(this.totalPages(), p + 1)); }

  warrantyState(date: string): { label: string; cls: string } {
    if (!date) return { label: 'Unknown', cls: 'badge-ghost' };
    const days = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
    if (days < 0) return { label: 'Expired', cls: 'badge-error' };
    if (days <= 30) return { label: `${days}d left`, cls: 'badge-warning' };
    return { label: 'Active', cls: 'badge-success' };
  }
}
