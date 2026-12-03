import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { LandingPage } from './pages/landing/landing';
import { LoginPage } from './pages/login/login';
import { RegisterPage } from './pages/register/register';
import { ProductsPage } from './pages/products/products';
import { WarrantiesPage } from './pages/warranties/warranties';

export const routes: Routes = [
  { path: '', component: LandingPage },
  { path: 'login', component: LoginPage, canActivate: [guestGuard] },
  { path: 'register', component: RegisterPage, canActivate: [guestGuard] },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardPage), canActivate: [authGuard] },
  { path: 'products', component: ProductsPage, canActivate: [authGuard] },
  { path: 'warranties', component: WarrantiesPage, canActivate: [authGuard] },
  { path: 'settings', loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsPage), canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
