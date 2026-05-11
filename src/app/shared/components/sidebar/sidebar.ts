import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

interface MenuItem {
  label: string;
  icon:  string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      @for (item of getMenuItems(); track item.route) {
        <a
          [routerLink]="item.route"
          routerLinkActive="active"
          class="menu-item">
          <span class="icon">{{ item.icon }}</span>
          <span class="label">{{ item.label }}</span>
        </a>
      }
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 220px;
      min-height: calc(100vh - 64px);
      background: #f8f7ff;
      border-right: 1px solid #e0e7ff;
      padding: 1.5rem 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .menu-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1.5rem;
      color: #4b5563;
      text-decoration: none;
      font-size: 0.9rem;
      border-radius: 0 8px 8px 0;
      margin-right: 1rem;
      transition: all 0.2s;
    }
    .menu-item:hover {
      background: #e0e7ff;
      color: #4f46e5;
    }
    .menu-item.active {
      background: #e0e7ff;
      color: #4f46e5;
      font-weight: 600;
    }
    .icon { font-size: 1.1rem; }
  `]
})
export class SidebarComponent {
  auth = inject(AuthService);

  getMenuItems(): MenuItem[] {
    const role = this.auth.getRole();

    const menus: Record<string, MenuItem[]> = {
      'ADMINISTRADOR': [
        { label: 'Dashboard',    icon: '📊', route: '/admin/dashboard' },
        { label: 'Usuarios',     icon: '👥', route: '/admin/usuarios' },
        { label: 'Categorías',   icon: '📁', route: '/admin/categorias' },
        { label: 'Habilidades',  icon: '🛠️', route: '/admin/habilidades' },
        { label: 'Solicitudes',  icon: '📋', route: '/admin/solicitudes' },
        { label: 'Comisión',     icon: '💹', route: '/admin/comision' },
        { label: 'Saldo Global', icon: '💰', route: '/admin/saldo-global' },
        { label: 'Reportes',     icon: '📈', route: '/admin/reportes' }
      ],
      'CLIENTE': [
        { label: 'Dashboard',   icon: '📊', route: '/cliente/dashboard' },
        { label: 'Proyectos',   icon: '📂', route: '/cliente/proyectos' },
        { label: 'Saldo',       icon: '💳', route: '/cliente/saldo' },
        { label: 'Reportes',    icon: '📈', route: '/cliente/reportes' }
      ],
      'FREELANCER': [
        { label: 'Dashboard',   icon: '📊', route: '/freelancer/dashboard' },
        { label: 'Explorar',    icon: '🔍', route: '/freelancer/explorar' },
        { label: 'Propuestas',  icon: '📝', route: '/freelancer/propuestas' },
        { label: 'Contratos',   icon: '📄', route: '/freelancer/contratos' },
        { label: 'Reportes',    icon: '📈', route: '/freelancer/reportes' }
      ]
    };

    return menus[role ?? ''] ?? [];
  }
}