import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ThemeName, ThemeService } from '../../core/theme.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../ui/icon';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const next = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return next && confirm && next !== confirm ? { mismatch: true } : null;
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, Icon],
  template: `
  <div class="mx-auto max-w-4xl">
    <header class="rise">
      <h1 class="text-3xl font-extrabold tracking-tight">Settings</h1>
      <p class="mt-1 text-base-content/60">Manage your account, appearance and security.</p>
    </header>

    <div class="mt-8 grid gap-5">
      <section class="rise rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"><app-icon name="user" [size]="20" /></span>
          <div>
            <h2 class="text-lg font-bold">Account</h2>
            <p class="text-sm text-base-content/60">The email you use to sign in.</p>
          </div>
        </div>

        <div class="mt-5">
          @if (loadingProfile()) {
            <div class="h-14 w-full animate-pulse rounded-2xl bg-base-200"></div>
          } @else if (profile(); as p) {
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-base-200/60 px-4 py-3">
              <div class="flex items-center gap-3">
                <span class="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary font-bold text-primary-content">
                  {{ p.email.charAt(0).toUpperCase() }}
                </span>
                <div>
                  <p class="text-xs uppercase tracking-wide text-base-content/50">Email</p>
                  <p class="font-semibold">{{ p.email }}</p>
                </div>
              </div>
              <span class="badge badge-success badge-sm">Signed in</span>
            </div>
          } @else {
            <p class="text-sm text-base-content/60">Could not load your profile. Try refreshing the page.</p>
          }
        </div>
      </section>

      <section class="rise rise-delay-1 rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-secondary/10 text-secondary"><app-icon name="sun" [size]="20" /></span>
          <div>
            <h2 class="text-lg font-bold">Appearance</h2>
            <p class="text-sm text-base-content/60">Choose the theme that suits you.</p>
          </div>
        </div>

        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            (click)="setTheme('keeply')"
            class="flex items-center justify-between gap-3 rounded-2xl border-2 border-base-content/10 p-4 text-left transition hover:shadow-md"
            [class.ring-2]="theme.theme() === 'keeply'"
            [class.ring-primary]="theme.theme() === 'keeply'"
          >
            <div class="flex items-center gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-900"><app-icon name="sun" [size]="18" /></span>
              <div>
                <p class="font-semibold">Light</p>
                <p class="text-xs text-base-content/60">Bright and clean</p>
              </div>
            </div>
            @if (theme.theme() === 'keeply') { <span class="badge badge-primary badge-sm">Active</span> }
          </button>

          <button
            type="button"
            (click)="setTheme('keeplydark')"
            class="flex items-center justify-between gap-3 rounded-2xl border-2 border-base-content/10 p-4 text-left transition hover:shadow-md"
            [class.ring-2]="theme.theme() === 'keeplydark'"
            [class.ring-primary]="theme.theme() === 'keeplydark'"
          >
            <div class="flex items-center gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 bg-slate-900 text-white"><app-icon name="moon" [size]="18" /></span>
              <div>
                <p class="font-semibold">Dark</p>
                <p class="text-xs text-base-content/60">Easy on the eyes</p>
              </div>
            </div>
            @if (theme.theme() === 'keeplydark') { <span class="badge badge-primary badge-sm">Active</span> }
          </button>
        </div>
      </section>

      <section class="rise rise-delay-2 rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-warning/10 text-warning"><app-icon name="lock" [size]="20" /></span>
          <div>
            <h2 class="text-lg font-bold">Security</h2>
            <p class="text-sm text-base-content/60">Change the password for your account.</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="changePassword()" class="mt-5 grid gap-4" novalidate>
          <label class="form-control w-full">
            <span class="mb-1.5 text-sm font-medium">Current password</span>
            <input
              type="password"
              formControlName="currentPassword"
              autocomplete="current-password"
              class="input input-bordered w-full"
              [class.input-error]="form.controls.currentPassword.invalid && form.controls.currentPassword.touched"
              placeholder="Enter current password"
            />
            @if (form.controls.currentPassword.invalid && form.controls.currentPassword.touched) {
              <span class="mt-1 text-xs text-error">Current password is required.</span>
            }
          </label>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="form-control w-full">
              <span class="mb-1.5 text-sm font-medium">New password</span>
              <input
                type="password"
                formControlName="newPassword"
                autocomplete="new-password"
                class="input input-bordered w-full"
                [class.input-error]="form.controls.newPassword.invalid && form.controls.newPassword.touched"
                placeholder="At least 6 characters"
              />
              @if (form.controls.newPassword.invalid && form.controls.newPassword.touched) {
                <span class="mt-1 text-xs text-error">New password must be at least 6 characters.</span>
              }
            </label>

            <label class="form-control w-full">
              <span class="mb-1.5 text-sm font-medium">Confirm new password</span>
              <input
                type="password"
                formControlName="confirmPassword"
                autocomplete="new-password"
                class="input input-bordered w-full"
                [class.input-error]="form.hasError('mismatch') && form.controls.confirmPassword.touched"
                placeholder="Repeat new password"
              />
              @if (form.hasError('mismatch') && form.controls.confirmPassword.touched) {
                <span class="mt-1 text-xs text-error">Passwords do not match.</span>
              }
            </label>
          </div>

          @if (error()) {
            <div class="alert alert-error py-2 text-sm" role="alert">
              <app-icon name="alert" [size]="16" />
              <span>{{ error() }}</span>
            </div>
          }

          <div class="flex justify-end">
            <button type="submit" class="btn btn-primary gap-2 shadow-lg shadow-primary/25" [disabled]="saving()">
              @if (saving()) { <span class="loading loading-spinner loading-sm"></span> }
              <app-icon name="lock" [size]="16" />
              {{ saving() ? 'Updating…' : 'Update password' }}
            </button>
          </div>
        </form>
      </section>

      <section class="rounded-3xl border border-base-content/10 bg-base-100/80 p-6 shadow-sm backdrop-blur">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold">Session</h2>
            <p class="text-sm text-base-content/60">Sign out of this device.</p>
          </div>
          <button class="btn btn-outline btn-error gap-2" (click)="logout()">
            <app-icon name="log-out" [size]="18" />
            Logout
          </button>
        </div>
      </section>
    </div>
  </div>`
})
export class SettingsPage implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  readonly theme = inject(ThemeService);

  profile = signal<{ id: string; email: string } | null>(null);
  loadingProfile = signal(true);
  saving = signal(false);
  error = signal('');

  form = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  ngOnInit() {
    this.auth.me().subscribe({
      next: p => {
        this.profile.set(p);
        this.loadingProfile.set(false);
      },
      error: () => this.loadingProfile.set(false),
    });
  }

  setTheme(theme: ThemeName) {
    this.theme.setTheme(theme);
  }

  changePassword() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const { currentPassword, newPassword } = this.form.getRawValue();

    this.auth.changePassword(currentPassword!, newPassword!).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.toast.show('Password updated successfully.', 'success');
      },
      error: err => {
        this.saving.set(false);
        this.error.set(err?.error?.title ?? 'Could not update password.');
      },
    });
  }

  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: () => this.router.navigateByUrl('/'),
    });
  }
}
