import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { ThemeService } from './core/theme.service';
import { ToastService } from './core/toast.service';
import { ConfirmService } from './core/confirm.service';
import { Icon } from './ui/icon';

@Component({
  selector: 'app-root', imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app.html', styleUrl: './app.scss',
})
export class App {
  auth = inject(AuthService);
  theme = inject(ThemeService);
  toast = inject(ToastService);
  confirm = inject(ConfirmService);
  private router = inject(Router);

  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => this.router.navigateByUrl('/login'),
    });
  }
}
