import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="brand">
        <span class="logo">⚡</span>
        <span class="name">ConnectWork</span>
      </div>

      <div class="user-info">
        <span class="role-badge" [class]="getRoleClass()">
          {{ getRoleLabel() }}
        </span>
        <span class="username">{{ auth.currentUser()?.nombre }}</span>
        <button class="btn-logout" (click)="logout()">
          Cerrar sesión
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      height: 64px;
      background: #1e1b4b;
      color: white;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.3rem;
      font-weight: 700;
    }
    .logo { font-size: 1.5rem; }
    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .username {
      font-size: 0.9rem;
      color: #c7d2fe;
    }
    .role-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .role-admin      { background: #7c3aed; color: white; }
    .role-cliente    { background: #0891b2; color: white; }
    .role-freelancer { background: #059669; color: white; }
    .btn-logout {
      padding: 0.4rem 1rem;
      border: 1px solid #c7d2fe;
      border-radius: 8px;
      background: transparent;
      color: #c7d2fe;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .btn-logout:hover {
      background: #c7d2fe;
      color: #1e1b4b;
    }
  `]
})
export class NavbarComponent {
  auth   = inject(AuthService);
  router = inject(Router);

  logout(): void {
    this.auth.logout();
  }

  getRoleClass(): string {
    const role = this.auth.getRole();
    const map: Record<string, string> = {
      'ADMINISTRADOR': 'role-badge role-admin',
      'CLIENTE':       'role-badge role-cliente',
      'FREELANCER':    'role-badge role-freelancer'
    };
    return map[role ?? ''] ?? 'role-badge';
  }

  getRoleLabel(): string {
    const role = this.auth.getRole();
    const map: Record<string, string> = {
      'ADMINISTRADOR': 'Admin',
      'CLIENTE':       'Cliente',
      'FREELANCER':    'Freelancer'
    };
    return map[role ?? ''] ?? '';
  }
}