import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UsuarioService } from '../../../../core/services/usuario';
import { SaldoService } from '../../../../core/services/saldo';
import { CategoriaService } from '../../../../core/services/categoria';
import { HabilidadService } from '../../../../core/services/habilidad';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyFormatPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">📊 Dashboard Admin</h1>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalUsuarios() }}</span>
          <span class="stat-label">Usuarios registrados</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📁</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalCategorias() }}</span>
          <span class="stat-label">Categorías activas</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🛠️</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalHabilidades() }}</span>
          <span class="stat-label">Habilidades activas</span>
        </div>
      </div>
      <div class="stat-card highlight">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <span class="stat-value">{{ saldoGlobal() | currencyFormat }}</span>
          <span class="stat-label">Saldo global plataforma</span>
        </div>
      </div>
    </div>

    <!-- Accesos rápidos -->
    <h2 class="section-title">Accesos rápidos</h2>
    <div class="quick-access">
      <a routerLink="/admin/usuarios" class="quick-card">
        <span>👥</span>
        <p>Gestionar usuarios</p>
      </a>
      <a routerLink="/admin/categorias" class="quick-card">
        <span>📁</span>
        <p>Gestionar categorías</p>
      </a>
      <a routerLink="/admin/habilidades" class="quick-card">
        <span>🛠️</span>
        <p>Gestionar habilidades</p>
      </a>
      <a routerLink="/admin/solicitudes" class="quick-card">
        <span>📋</span>
        <p>Ver solicitudes</p>
      </a>
      <a routerLink="/admin/comision" class="quick-card">
        <span>💹</span>
        <p>Cambiar comisión</p>
      </a>
      <a routerLink="/admin/reportes" class="quick-card">
        <span>📈</span>
        <p>Ver reportes</p>
      </a>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      border: 1px solid #e5e7eb;
    }
    .stat-card.highlight {
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      border: none;
    }
    .stat-card.highlight .stat-label { color: #c7d2fe; }
    .stat-icon { font-size: 2rem; }
    .stat-info {
      display: flex;
      flex-direction: column;
    }
    .stat-value {
      font-size: 1.6rem;
      font-weight: 700;
      color: #1e1b4b;
    }
    .stat-card.highlight .stat-value { color: white; }
    .stat-label {
      font-size: 0.8rem;
      color: #6b7280;
    }
    .section-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: #1e1b4b;
      margin-bottom: 1rem;
    }
    .quick-access {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 1rem;
    }
    .quick-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      border: 1px solid #e5e7eb;
      transition: all 0.2s;
      cursor: pointer;
    }
    .quick-card span { font-size: 2rem; }
    .quick-card p {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
      text-align: center;
    }
    .quick-card:hover {
      border-color: #6366f1;
      box-shadow: 0 4px 12px rgba(99,102,241,0.15);
      transform: translateY(-2px);
    }
  `]
})
export class DashboardComponent implements OnInit {
  private usuarioService  = inject(UsuarioService);
  private saldoService    = inject(SaldoService);
  private categoriaService = inject(CategoriaService);
  private habilidadService = inject(HabilidadService);

  totalUsuarios   = signal(0);
  totalCategorias = signal(0);
  totalHabilidades = signal(0);
  saldoGlobal     = signal(0);

  ngOnInit(): void {
    this.usuarioService.getTodos().subscribe(r => {
      this.totalUsuarios.set(r.data?.length ?? 0);
    });
    this.categoriaService.getTodas().subscribe(r => {
      this.totalCategorias.set(r.data?.length ?? 0);
    });
    this.habilidadService.getTodas().subscribe(r => {
      this.totalHabilidades.set(r.data?.length ?? 0);
    });
    this.saldoService.getSaldoGlobal().subscribe(r => {
      this.saldoGlobal.set(r.data?.saldoGlobal ?? 0);
    });
  }
}