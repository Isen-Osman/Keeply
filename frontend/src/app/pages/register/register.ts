import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true, imports: [FormsModule, RouterLink],
  template: `
  <section class="auth card">
    <h2>Register</h2>
    <form (ngSubmit)="submit()">
      <label>Email
        <input [(ngModel)]="email" name="email" type="email" required placeholder="you@example.com" />
      </label>
      <label>Password
        <input [(ngModel)]="password" name="password" type="password" required placeholder="Password" />
      </label>
      <div class="form-actions">
        <button type="submit">Register</button>
        <a routerLink="/login">Back to login</a>
      </div>
    </form>
    <p class="error">{{error()}}</p>
  </section>`
})
export class RegisterPage {
  private auth = inject(AuthService); private router = inject(Router);
  email = ''; password = ''; error = signal('');
  submit() { this.auth.register(this.email, this.password).subscribe({ next: () => this.router.navigateByUrl('/dashboard'), error: e => this.error.set(e.error?.title || 'Register failed') }); }
}
