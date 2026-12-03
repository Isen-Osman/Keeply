import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Icon } from '../../ui/icon';

@Component({
  standalone: true, imports: [FormsModule, RouterLink, Icon],
  template: `
  <section class="rise mx-auto max-w-5xl">
    <div class="grid overflow-hidden rounded-[2rem] border border-base-content/10 bg-base-100/80 shadow-2xl shadow-primary/10 backdrop-blur lg:grid-cols-2">
      <aside class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-secondary via-primary to-primary p-10 text-primary-content lg:flex">
        <div class="pointer-events-none absolute -right-16 -top-16 h-60 w-60 animate-blob rounded-full bg-white/15 blur-2xl"></div>
        <div class="pointer-events-none absolute -bottom-24 -left-12 h-72 w-72 animate-blob rounded-full bg-white/10 blur-3xl"></div>
        <div class="relative">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 text-xl font-black backdrop-blur">K</span>
            <span class="text-2xl font-extrabold tracking-tight">Keeply</span>
          </div>
          <h1 class="mt-14 text-3xl font-extrabold leading-tight">Get started in under a minute.</h1>
          <p class="mt-3 max-w-xs text-primary-content/80">Create your free account and keep every warranty safe and searchable.</p>
          <ul class="mt-9 space-y-4 text-sm font-medium">
            <li class="flex items-center gap-3">
              <span class="grid h-7 w-7 place-items-center rounded-full bg-white/15"><app-icon name="sparkles" [size]="15" /></span>
              Add products with one click
            </li>
            <li class="flex items-center gap-3">
              <span class="grid h-7 w-7 place-items-center rounded-full bg-white/15"><app-icon name="clock" [size]="15" /></span>
              Get expiry reminders before it's too late
            </li>
            <li class="flex items-center gap-3">
              <span class="grid h-7 w-7 place-items-center rounded-full bg-white/15"><app-icon name="shield-check" [size]="15" /></span>
              Keep claims and receipts together
            </li>
          </ul>
        </div>
        <div class="relative mt-10 flex items-center gap-2 text-xs text-primary-content/70">
          <app-icon name="shield-check" [size]="16" /> Your data stays private
        </div>
      </aside>

      <div class="p-8 sm:p-10">
        <div class="mx-auto w-full max-w-sm">
          <div class="mb-8 flex items-center gap-2.5 lg:hidden">
            <span class="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg font-black text-primary-content shadow-lg shadow-primary/30">K</span>
            <span class="text-xl font-extrabold">Keeply</span>
          </div>
          <h2 class="text-2xl font-extrabold tracking-tight">Create your account</h2>
          <p class="mt-1 text-sm text-base-content/60">Start tracking warranties in minutes</p>

          <form (ngSubmit)="submit()" class="mt-8 space-y-5">
            <label class="block">
              <span class="field-label">Email</span>
              <div class="relative">
                <app-icon name="mail" [size]="18" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input class="input w-full pl-11" [(ngModel)]="email" name="email" type="email" required placeholder="you@example.com" />
              </div>
            </label>
            <label class="block">
              <span class="field-label">Password</span>
              <div class="relative">
                <app-icon name="lock" [size]="18" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input class="input w-full pl-11" [(ngModel)]="password" name="password" type="password" required placeholder="Password" />
              </div>
            </label>
            <button class="btn btn-primary w-full gap-2 shadow-lg shadow-primary/25" type="submit">
              Register
              <app-icon name="arrow-right" [size]="18" />
            </button>
          </form>

          @if (error()) {
            <div class="alert alert-error mt-4 text-sm">
              <app-icon name="alert" [size]="18" />
              {{error()}}
            </div>
          }

          <p class="mt-6 text-center text-sm text-base-content/60">
            Already have an account?
            <a class="link link-primary font-semibold" routerLink="/login">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  </section>`
})
export class RegisterPage {
  private auth = inject(AuthService); private router = inject(Router);
  email = ''; password = ''; error = signal('');
  submit() { this.auth.register(this.email, this.password).subscribe({ next: () => this.router.navigateByUrl('/dashboard'), error: e => this.error.set(e.error?.title || 'Register failed') }); }
}
