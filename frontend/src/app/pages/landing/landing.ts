import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../ui/icon';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, Icon],
  template: `
  <div class="flex flex-col gap-20 sm:gap-24">
    <section class="rise grid items-center gap-12 lg:grid-cols-2">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <app-icon name="sparkles" [size]="14" /> Warranty tracking, simplified
        </span>
        <h1 class="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
          Every warranty,<br />
          <span class="text-gradient">beautifully tracked.</span>
        </h1>
        <p class="mt-5 max-w-lg text-base text-base-content/60 sm:text-lg">
          Keeply keeps your products, receipts, expiry dates and claims in one calm, organized place — so you never miss a deadline again.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          @if (auth.loggedIn()) {
            <a routerLink="/dashboard" class="btn btn-primary btn-lg gap-2 shadow-lg shadow-primary/25">
              Open dashboard <app-icon name="arrow-right" [size]="18" />
            </a>
            <a routerLink="/products" class="btn btn-ghost btn-lg gap-2">View products</a>
          } @else {
            <a routerLink="/register" class="btn btn-primary btn-lg gap-2 shadow-lg shadow-primary/25">
              Get started free <app-icon name="arrow-right" [size]="18" />
            </a>
            <a routerLink="/login" class="btn btn-ghost btn-lg gap-2">Sign in</a>
          }
        </div>
        <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-base-content/60">
          <span class="inline-flex items-center gap-2"><app-icon name="check" [size]="16" class="text-success" /> No credit card</span>
          <span class="inline-flex items-center gap-2"><app-icon name="check" [size]="16" class="text-success" /> Free to use</span>
          <span class="inline-flex items-center gap-2"><app-icon name="check" [size]="16" class="text-success" /> Private by design</span>
        </div>
      </div>

      <div class="rise rise-delay-1 relative">
        <div class="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/20 blur-3xl"></div>
        <div class="relative rounded-[2rem] border border-base-content/10 bg-base-100/80 p-5 shadow-2xl shadow-primary/10 backdrop-blur sm:p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-sm font-black text-primary-content">K</span>
              <span class="text-sm font-bold">Your dashboard</span>
            </div>
            <span class="badge badge-success badge-sm">All good</span>
          </div>

          <div class="mt-5 grid grid-cols-3 gap-2">
            <div class="rounded-xl bg-primary/10 p-3">
              <p class="text-xs text-base-content/50">Products</p>
              <p class="mt-1 text-xl font-extrabold text-primary">12</p>
            </div>
            <div class="rounded-xl bg-success/10 p-3">
              <p class="text-xs text-base-content/50">Active</p>
              <p class="mt-1 text-xl font-extrabold text-success">9</p>
            </div>
            <div class="rounded-xl bg-warning/10 p-3">
              <p class="text-xs text-base-content/50">Expiring</p>
              <p class="mt-1 text-xl font-extrabold text-warning">2</p>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            @for (row of preview; track row.name) {
              <div class="flex items-center justify-between gap-3 rounded-xl border border-base-content/10 bg-base-100 px-3 py-2.5">
                <div class="flex min-w-0 items-center gap-3">
                  <span class="grid h-9 w-9 place-items-center rounded-lg bg-base-200 text-base-content/60"><app-icon [name]="row.icon" [size]="16" /></span>
                  <div class="min-w-0">
                    <p class="truncate text-sm font-semibold">{{row.name}}</p>
                    <p class="text-xs text-base-content/50">{{row.meta}}</p>
                  </div>
                </div>
                <span class="badge badge-sm {{row.cls}}">{{row.status}}</span>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <section>
      <div class="mx-auto max-w-2xl text-center">
        <h2 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Everything you need, nothing you don't</h2>
        <p class="mt-3 text-base-content/60">Powerful features wrapped in a clean, friendly interface.</p>
      </div>
      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (feature of features; track feature.title) {
          <div class="rise rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><app-icon [name]="feature.icon" [size]="24" /></span>
            <h3 class="mt-4 text-lg font-bold">{{feature.title}}</h3>
            <p class="mt-1 text-sm text-base-content/60">{{feature.text}}</p>
          </div>
        }
      </div>
    </section>

    <section>
      <div class="mx-auto max-w-2xl text-center">
        <h2 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Get started in three steps</h2>
        <p class="mt-3 text-base-content/60">From sign up to fully organized in minutes.</p>
      </div>
      <div class="mt-10 grid gap-4 md:grid-cols-3">
        @for (step of steps; track step.title; let i = $index) {
          <div class="relative rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
            <span class="text-5xl font-black text-primary/15">{{ i + 1 }}</span>
            <h3 class="mt-2 text-lg font-bold">{{step.title}}</h3>
            <p class="mt-1 text-sm text-base-content/60">{{step.text}}</p>
          </div>
        }
      </div>
    </section>

    <section class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-secondary p-8 text-primary-content shadow-2xl shadow-primary/20 sm:p-12">
      <div class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 animate-blob rounded-full bg-white/15 blur-2xl"></div>
      <div class="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 animate-blob rounded-full bg-white/10 blur-3xl"></div>
      <div class="relative mx-auto max-w-2xl text-center">
        <h2 class="text-3xl font-extrabold tracking-tight sm:text-4xl">Stop losing track of your warranties.</h2>
        <p class="mt-3 text-primary-content/80">Create your free account today and keep everything in one place.</p>
        <div class="mt-7 flex flex-wrap justify-center gap-3">
          @if (auth.loggedIn()) {
            <a routerLink="/dashboard" class="btn gap-2 border-0 bg-white text-primary shadow-lg shadow-black/5 hover:bg-white/90">
              Open dashboard <app-icon name="arrow-right" [size]="18" />
            </a>
            <a routerLink="/warranties" class="btn border-0 bg-white/15 text-primary-content hover:bg-white/25">Review warranties</a>
          } @else {
            <a routerLink="/register" class="btn gap-2 border-0 bg-white text-primary shadow-lg shadow-black/5 hover:bg-white/90">
              Create free account <app-icon name="arrow-right" [size]="18" />
            </a>
            <a routerLink="/login" class="btn border-0 bg-white/15 text-primary-content hover:bg-white/25">Sign in</a>
          }
        </div>
      </div>
    </section>

    <footer class="flex flex-col items-center justify-between gap-3 border-t border-base-content/10 py-8 text-sm text-base-content/50 sm:flex-row">
      <div class="flex items-center gap-2">
        <span class="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary text-xs font-black text-primary-content">K</span>
        <span class="font-semibold text-base-content/70">Keeply</span>
        <span>— warranty tracking made simple.</span>
      </div>
      <div class="flex items-center gap-4">
        @if (auth.loggedIn()) {
          <a routerLink="/dashboard" class="hover:text-primary">Dashboard</a>
          <a routerLink="/warranties" class="hover:text-primary">Warranties</a>
        } @else {
          <a routerLink="/login" class="hover:text-primary">Login</a>
          <a routerLink="/register" class="hover:text-primary">Register</a>
        }
      </div>
    </footer>
  </div>`
})
export class LandingPage {
  auth = inject(AuthService);

  preview = [
    { name: 'MacBook Pro', meta: 'Expires Mar 12, 2027', status: 'Active', cls: 'badge-success', icon: 'package' },
    { name: 'Espresso machine', meta: '12 days left', status: 'Expiring', cls: 'badge-warning', icon: 'clock' },
    { name: 'Smart TV', meta: 'Expired', status: 'Expired', cls: 'badge-error', icon: 'alert' },
  ];

  features = [
    { icon: 'package', title: 'Track every product', text: 'Add products with price, store and purchase date in seconds.' },
    { icon: 'clock', title: 'Never miss expiry', text: 'See exactly what is active, expiring soon or already expired.' },
    { icon: 'file', title: 'Keep documents', text: 'Attach receipts, invoices and photos right to each product.' },
    { icon: 'message', title: 'Manage claims', text: 'Open warranty claims and follow their status end to end.' },
    { icon: 'search', title: 'Find anything fast', text: 'Search and sort your whole inventory instantly.' },
    { icon: 'shield-check', title: 'Private & secure', text: 'Your data belongs to you and stays protected.' },
  ];

  steps = [
    { title: 'Create your account', text: 'Sign up in seconds — no credit card required.' },
    { title: 'Add your products', text: 'Add items, purchase dates and receipts.' },
    { title: 'Relax', text: 'Keeply keeps an eye on every expiry date for you.' },
  ];
}
