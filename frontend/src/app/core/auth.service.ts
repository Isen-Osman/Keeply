import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

type AuthResponse = { token: string; refreshToken: string };
type Profile = { id: string; email: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  loggedIn = signal(!!localStorage.getItem('token'));

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(tap(r => this.setTokens(r)));
  }
  register(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, { email, password }).pipe(tap(r => this.setTokens(r)));
  }
  refresh() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/refresh`, { refreshToken }).pipe(tap(r => this.setTokens(r)));
  }
  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post(`${environment.apiUrl}/auth/logout`, { refreshToken }).pipe(tap({ next: () => this.clear(), error: () => this.clear() }));
  }
  me() {
    return this.http.get<Profile>(`${environment.apiUrl}/auth/me`);
  }
  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword });
  }
  get token() { return localStorage.getItem('token'); }
  private setTokens(r: AuthResponse) { localStorage.setItem('token', r.token); localStorage.setItem('refreshToken', r.refreshToken); this.loggedIn.set(true); }
  clear() { localStorage.removeItem('token'); localStorage.removeItem('refreshToken'); this.loggedIn.set(false); }
}
