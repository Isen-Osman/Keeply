import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Icon } from '../../ui/icon';

@Component({
  standalone: true,
  imports: [RouterLink, Icon],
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
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div class="rise group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><app-icon name="package" [size]="24" /></span>
            <app-icon name="trending-up" [size]="20" class="text-base-content/20" />
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.totalProducts}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Products</p>
        </div>

        <div class="rise rise-delay-1 group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-success/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-success/10 text-success"><app-icon name="shield-check" [size]="24" /></span>
            <span class="badge badge-success badge-sm badge-outline">Live</span>
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.activeWarranties}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Active warranties</p>
        </div>

        <div class="rise rise-delay-2 group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-warning/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-warning/15 text-warning"><app-icon name="clock" [size]="24" /></span>
            <span class="badge badge-warning badge-sm badge-outline">Soon</span>
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.expiringWarranties}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Expiring soon</p>
        </div>

        <div class="rise group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-error/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-error/10 text-error"><app-icon name="alert" [size]="24" /></span>
            <app-icon name="trending-up" [size]="20" class="rotate-90 text-base-content/20" />
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.expiredWarranties}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Expired</p>
        </div>

        <div class="rise rise-delay-1 group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-info/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-info/10 text-info"><app-icon name="message" [size]="24" /></span>
            <app-icon name="chevron-right" [size]="20" class="text-base-content/20" />
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.openClaims}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Open claims</p>
        </div>

        <div class="rise rise-delay-2 group relative overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-secondary/10">
          <div class="flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-secondary/10 text-secondary"><app-icon name="file" [size]="24" /></span>
            <app-icon name="file" [size]="20" class="text-base-content/20" />
          </div>
          <p class="mt-5 text-3xl font-extrabold tracking-tight">{{summary.totalDocuments}}</p>
          <p class="mt-1 text-sm font-medium text-base-content/60">Documents</p>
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
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        @for (i of [1, 2, 3, 4, 5, 6]; track i) {
          <div class="rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm">
            <div class="flex items-center justify-between">
              <div class="skeleton h-12 w-12 rounded-2xl"></div>
              <div class="skeleton h-4 w-10"></div>
            </div>
            <div class="skeleton mt-5 h-8 w-16"></div>
            <div class="skeleton mt-2 h-3 w-24"></div>
          </div>
        }
      </div>
    }
  </section>`
})
export class DashboardPage implements OnInit {
  private api = inject(ApiService);
  s = signal<any | null>(null);
  ngOnInit() { this.api.getDashboard().subscribe(r => this.s.set(r)); }
}
