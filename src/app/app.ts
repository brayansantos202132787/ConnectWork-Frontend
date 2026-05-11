import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/services/auth';
import { NavbarComponent } from './shared/components/navbar/navbar';
import { SidebarComponent } from './shared/components/sidebar/sidebar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent],
  template: `
    @if (auth.isAuthenticated() && !isAuthPage()) {
      <app-navbar />
      <div class="layout">
        <app-sidebar />
        <main class="content">
          <router-outlet />
        </main>
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [`
    .layout {
      display: flex;
      min-height: calc(100vh - 64px);
    }
    .content {
      flex: 1;
      padding: 2rem;
      background: #fafafa;
      overflow-y: auto;
    }
  `]
})
export class AppComponent {
  auth   = inject(AuthService);
  router = inject(Router);

  isAuthPage(): boolean {
    const url = this.router.url;
    return url.includes('/login') ||
           url.includes('/register') ||
           url.includes('/no-autorizado');
  }
}