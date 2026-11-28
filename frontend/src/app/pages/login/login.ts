import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true, imports: [FormsModule, RouterLink],
  template: `
  <h2>Login</h2>
  <form (ngSubmit)="submit()">
    <input [(ngModel)]="email" name="email" placeholder="Email" />
    <input [(ngModel)]="password" name="password" type="password" placeholder="Password" />
    <button type="submit">Login</button>
  </form>
  <p>{{error}}</p>
  <a routerLink="/register">Register</a>`
})
export class LoginPage {
  private auth = inject(AuthService); private router = inject(Router);
  email = ''; password = ''; error = '';
  submit() { this.auth.login(this.email, this.password).subscribe({ next: () => this.router.navigateByUrl('/dashboard'), error: () => this.error = 'Login failed' }); }
}
