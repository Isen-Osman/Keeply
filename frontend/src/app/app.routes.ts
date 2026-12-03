import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { LandingPage } from './pages/landing/landing';
import { LoginPage } from './pages/login/login';
import { RegisterPage } from './pages/register/register';
import { DashboardPage } from './pages/dashboard/dashboard';
import { ProductsPage } from './pages/products/products';
import { WarrantiesPage } from './pages/warranties/warranties';

export const routes: Routes = [
  { path: '', component: LandingPage, canActivate: [guestGuard] },
  { path: 'login', component: LoginPage },
  { path: 'register', component: RegisterPage },
  { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
  { path: 'products', component: ProductsPage, canActivate: [authGuard] },
  { path: 'warranties', component: WarrantiesPage, canActivate: [authGuard] },
  { path: 'settings', loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsPage), canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
