import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Icon } from '../../ui/icon';
import { NiceDatePipe } from '../../ui/format.pipes';

type Segment = {
  key: string;
  label: string;
  value: number;
  pct: number;
  pctLabel: number;
  dash: string;
  offset: number;
  stroke: string;
  dot: string;
  bar: string;
};

@Component({
  standalone: true,
  imports: [RouterLink, Icon, NiceDatePipe],
  template: `
  <section class="flex flex-col gap-8">
    <header class="rise relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-secondary p-8 text-primary-content shadow-2xl shadow-primary/20 sm:p-10">
      <div class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 animate-blob rounded-full bg-white/15 blur-2xl"></div>
      <div class="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 animate-blob rounded-full bg-white/10 blur-3xl"></div>
      <div class="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <app-icon name="sparkles" [size]="14" /> Your overview
          </span>
          <h1 class="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome back.</h1>
          <p class="mt-2 max-w-md text-sm text-primary-content/80 sm:text-base">Here is how your products and warranties are doing today.</p>
        </div>
        <a routerLink="/products" class="btn gap-2 border-0 bg-white text-primary shadow-lg shadow-black/5 hover:bg-white/90">
          <app-icon name="plus" [size]="18" /> Add product
        </a>
      </div>
    </header>

    @if (s(); as summary) {
      <div class="grid gap-4 lg:grid-cols-3">
        <div class="rise rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-lg font-bold">Warranty health</h2>
              <p class="text-sm text-base-content/60">Active, expiring and expired at a glance.</p>
            </div>
            @let hb = healthBadge();
            <span class="badge badge-sm shrink-0 gap-1 border-0 {{hb.cls}}">
              <app-icon [name]="hb.icon" [size]="12" /> {{hb.label}}
            </span>
          </div>

          <div class="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div class="relative grid shrink-0 place-items-center">
              <svg
                viewBox="0 0 100 100"
                class="h-40 w-40 -rotate-90"
                role="img"
                [attr.aria-label]="summary.activeWarranties + ' active, ' + summary.expiringWarranties + ' expiring, ' + summary.expiredWarranties + ' expired warranties'">
                <circle cx="50" cy="50" r="40" fill="none" stroke-width="12" class="stroke-base-200/70" pathLength="100" />
                @for (seg of segments(); track seg.key) {
                  @if (seg.value > 0) {
                    <circle
                      cx="50" cy="50" r="40" fill="none" stroke-width="12"
                      stroke-linecap="round"
                      pathLength="100"
                      [attr.stroke-dasharray]="seg.dash"
                      [attr.stroke-dashoffset]="-seg.offset"
                      [class]="seg.stroke">
                      <title>{{seg.label}}: {{seg.value}} ({{seg.pctLabel}}%)</title>
                    </circle>
                  }
                }
              </svg>
              <div class="absolute text-center">
                <p class="text-4xl font-extrabold tracking-tight">{{healthPct()}}<span class="text-lg font-bold text-base-content/40">%</span></p>
                <p class="text-xs font-medium text-base-content/50">healthy</p>
              </div>
            </div>

            <ul class="w-full space-y-3 sm:w-auto sm:min-w-[10rem]">
              @for (seg of segments(); track seg.key) {
                <li>
                  <div class="flex items-center justify-between gap-3 text-sm">
                    <span class="flex items-center gap-2 text-base-content/70">
                      <span [class]="seg.dot"></span>
                      {{seg.label}}
                    </span>
                    <span class="font-semibold tabular-nums">{{seg.value}}</span>
                  </div>
                  <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-base-200/80">
                    <div class="h-full rounded-full {{seg.bar}}" [style.width.%]="seg.pct"></div>
                  </div>
                </li>
              }
            </ul>
          </div>

          <div class="mt-5 rounded-2xl bg-base-200/60 px-3.5 py-2.5 text-xs text-base-content/70">
            @if (summary.totalProducts === 0) {
              No products yet — add one to start tracking warranties.
            } @else if (summary.expiredWarranties > 0) {
              <span class="font-semibold text-error">{{summary.expiredWarranties}} expired</span> and
              <span class="font-semibold text-warning">{{summary.expiringWarranties}} expiring soon</span> need attention.
            } @else if (summary.expiringWarranties > 0) {
              <span class="font-semibold text-warning">{{summary.expiringWarranties}} expiring soon</span> — renew before they lapse.
            } @else {
              <span class="font-semibold text-success">All warranties are healthy.</span> Nothing to do right now.
            }
          </div>

          @if (summary.totalProducts === 0) {
            <a routerLink="/products" class="btn btn-sm btn-primary mt-3 w-full gap-1.5">
              <app-icon name="plus" [size]="16" /> Add your first product
            </a>
          }
        </div>

        <div class="rise rise-delay-1 rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur lg:col-span-2">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-lg font-bold">Expiring soon</h2>
              <p class="text-sm text-base-content/60">Warranties ending in the next 60 days.</p>
            </div>
            <a routerLink="/warranties" class="btn btn-sm btn-ghost gap-1">
              View all <app-icon name="chevron-right" [size]="14" />
            </a>
          </div>

          <div class="mt-3 divide-y divide-base-content/10">
            @if (expiringLoading()) {
              @for (i of [1, 2, 3]; track i) {
                <div class="flex items-center gap-3 py-3" aria-hidden="true">
                  <div class="skeleton h-10 w-10 rounded-xl"></div>
                  <div class="flex-1 space-y-2">
                    <div class="skeleton h-3.5 w-40"></div>
                    <div class="skeleton h-3 w-56"></div>
                  </div>
                </div>
              }
            } @else {
              @for (w of expiring(); track w.productId) {
                @let st = warrantyState(w.warrantyExpirationDate);
                <a routerLink="/warranties" class="flex items-center justify-between gap-3 py-3 transition hover:opacity-80">
                  <div class="flex min-w-0 items-center gap-3">
                    <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-warning/10 text-warning"><app-icon name="shield" [size]="18" /></span>
                    <div class="min-w-0">
                      <p class="truncate font-semibold">{{w.productName}}</p>
                      <p class="truncate text-xs text-base-content/60">{{w.store}} • {{ w.warrantyExpirationDate | niceDate }}</p>
                    </div>
                  </div>
                  <span class="badge badge-sm shrink-0 {{st.cls}}">{{st.label}}</span>
                </a>
              } @empty {
                <div class="py-8 text-center">
                  <span class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-success/10 text-success"><app-icon name="circle-check" [size]="24" /></span>
                  <p class="mt-3 font-semibold">Nothing expiring soon</p>
                  <p class="text-sm text-base-content/60">You're all caught up.</p>
                </div>
              }
            }
          </div>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div class="rise flex items-center justify-between rounded-3xl border border-base-content/10 bg-base-100/80 p-5 shadow-sm backdrop-blur">
          <div>
            <p class="text-sm font-medium text-base-content/60">Total products</p>
            <p class="mt-1 text-2xl font-extrabold tracking-tight">{{summary.totalProducts}}</p>
          </div>
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><app-icon name="package" [size]="22" /></span>
        </div>
        <div class="rise rise-delay-1 flex items-center justify-between rounded-3xl border border-base-content/10 bg-base-100/80 p-5 shadow-sm backdrop-blur">
          <div>
            <p class="text-sm font-medium text-base-content/60">Open claims</p>
            <p class="mt-1 text-2xl font-extrabold tracking-tight">{{summary.openClaims}}</p>
          </div>
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-info/10 text-info"><app-icon name="message" [size]="22" /></span>
        </div>
        <div class="rise rise-delay-2 flex items-center justify-between rounded-3xl border border-base-content/10 bg-base-100/80 p-5 shadow-sm backdrop-blur">
          <div>
            <p class="text-sm font-medium text-base-content/60">Documents</p>
            <p class="mt-1 text-2xl font-extrabold tracking-tight">{{summary.totalDocuments}}</p>
          </div>
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-secondary/10 text-secondary"><app-icon name="file" [size]="22" /></span>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <a routerLink="/products" class="rise group flex items-center justify-between gap-4 rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
          <div class="flex items-center gap-4">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-content shadow-lg shadow-primary/25"><app-icon name="package" [size]="24" /></span>
            <div>
              <p class="font-bold">Manage products</p>
              <p class="text-sm text-base-content/60">Add items and upload receipts</p>
            </div>
          </div>
          <app-icon name="chevron-right" [size]="20" class="text-base-content/30 transition group-hover:translate-x-1 group-hover:text-primary" />
        </a>
        <a routerLink="/warranties" class="rise rise-delay-1 group flex items-center justify-between gap-4 rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-secondary/10">
          <div class="flex items-center gap-4">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-secondary to-primary text-primary-content shadow-lg shadow-secondary/25"><app-icon name="shield-check" [size]="24" /></span>
            <div>
              <p class="font-bold">Review warranties</p>
              <p class="text-sm text-base-content/60">See what is expiring next</p>
            </div>
          </div>
          <app-icon name="chevron-right" [size]="20" class="text-base-content/30 transition group-hover:translate-x-1 group-hover:text-secondary" />
        </a>
      </div>
    } @else {
      <div class="grid gap-4 lg:grid-cols-3" aria-hidden="true">
        <div class="rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm">
          <div class="skeleton h-4 w-32"></div>
          <div class="mt-6 flex items-center gap-4">
            <div class="skeleton h-40 w-40 rounded-full"></div>
            <div class="flex-1 space-y-3">
              <div class="skeleton h-3 w-full"></div>
              <div class="skeleton h-3 w-3/4"></div>
              <div class="skeleton h-3 w-2/3"></div>
            </div>
          </div>
        </div>
        <div class="rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm lg:col-span-2">
          <div class="skeleton h-4 w-40"></div>
          @for (i of [1, 2, 3]; track i) {
            <div class="mt-5 flex items-center gap-3">
              <div class="skeleton h-10 w-10 rounded-xl"></div>
              <div class="flex-1 space-y-2">
                <div class="skeleton h-3.5 w-48"></div>
                <div class="skeleton h-3 w-64"></div>
              </div>
            </div>
          }
        </div>
      </div>
      <div class="grid gap-4 sm:grid-cols-3" aria-hidden="true">
        @for (i of [1, 2, 3]; track i) {
          <div class="rounded-3xl border border-base-content/10 bg-base-100/80 p-5 shadow-sm">
            <div class="skeleton h-3 w-24"></div>
            <div class="skeleton mt-3 h-7 w-12"></div>
          </div>
        }
      </div>
    }
  </section>`
})
export class DashboardPage implements OnInit {
  private api = inject(ApiService);

  s = signal<any | null>(null);
  expiring = signal<any[]>([]);
  expiringLoading = signal(true);

  segments = computed<Segment[]>(() => {
    const summary = this.s();
    if (!summary) return [];

    const total = summary.totalProducts || 0;
    const expiring = summary.expiringWarranties || 0;
    const expired = summary.expiredWarranties || 0;
    const healthy = Math.max(0, (summary.activeWarranties || 0) - expiring);

    const parts = [
      { key: 'healthy', label: 'Active', value: healthy, stroke: 'stroke-success', dot: 'h-2.5 w-2.5 rounded-full bg-success', bar: 'bg-success' },
      { key: 'expiring', label: 'Expiring soon', value: expiring, stroke: 'stroke-warning', dot: 'h-2.5 w-2.5 rounded-full bg-warning', bar: 'bg-warning' },
      { key: 'expired', label: 'Expired', value: expired, stroke: 'stroke-error', dot: 'h-2.5 w-2.5 rounded-full bg-error', bar: 'bg-error' },
    ];

    let cumulative = 0;
    return parts.map(p => {
      const pct = total > 0 ? (p.value / total) * 100 : 0;
      const gap = pct > 4 ? 1.5 : 0;
      const shown = Math.max(0, pct - gap);
      const segment: Segment = {
        ...p,
        pct,
        pctLabel: Math.round(pct),
        dash: `${shown} ${100 - shown}`,
        offset: cumulative,
      };
      cumulative += pct;
      return segment;
    });
  });

  healthPct = computed(() => {
    const summary = this.s();
    if (!summary || !summary.totalProducts) return 0;
    const healthy = Math.max(0, (summary.activeWarranties || 0) - (summary.expiringWarranties || 0));
    return Math.round((healthy / summary.totalProducts) * 100);
  });

  healthBadge = computed<{ label: string; cls: string; icon: string }>(() => {
    const summary = this.s();
    if (!summary || !summary.totalProducts) return { label: 'No data', cls: 'badge-ghost', icon: 'shield' };
    if (summary.expiredWarranties > 0) return { label: 'Needs attention', cls: 'badge-error', icon: 'alert' };
    if (summary.expiringWarranties > 0) return { label: 'Watch list', cls: 'badge-warning', icon: 'clock' };
    return { label: 'Healthy', cls: 'badge-success', icon: 'circle-check' };
  });

  ngOnInit() {
    this.api.getDashboard().subscribe(r => this.s.set(r));
    this.api.getExpiring(60).subscribe({
      next: r => {
        this.expiring.set((r ?? []).slice(0, 6));
        this.expiringLoading.set(false);
      },
      error: () => this.expiringLoading.set(false),
    });
  }

  daysLeft(date: string) {
    if (!date) return 0;
    return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
  }

  warrantyState(date: string): { label: string; cls: string } {
    const days = this.daysLeft(date);
    if (days < 0) return { label: 'Expired', cls: 'badge-error' };
    if (days <= 30) return { label: `${days}d left`, cls: 'badge-warning' };
    return { label: 'Active', cls: 'badge-success' };
  }
}
