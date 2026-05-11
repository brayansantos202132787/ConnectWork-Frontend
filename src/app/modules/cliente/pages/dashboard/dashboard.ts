import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProyectoService } from '../../../../core/services/proyecto';
import { SaldoService } from '../../../../core/services/saldo';
import { ContratoService } from '../../../../core/services/contrato';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { EstadoProyectoPipe } from '../../../../shared/pipes/estado-proyecto-pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyFormatPipe, EstadoProyectoPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">📊 Mi Dashboard</h1>
      <a routerLink="/cliente/proyectos/nuevo" class="btn-primary">
        + Publicar proyecto
      </a>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📂</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalProyectos() }}</span>
          <span class="stat-label">Proyectos publicados</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📄</div>
        <div class="stat-info">
          <span class="stat-value">{{ contratosActivos() }}</span>
          <span class="stat-label">Contratos activos</span>
        </div>
      </div>
      <div class="stat-card highlight">
        <div class="stat-icon">💳</div>
        <div class="stat-info">
          <span class="stat-value">{{ saldoDisponible() | currencyFormat }}</span>
          <span class="stat-label">Saldo disponible</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔒</div>
        <div class="stat-info">
          <span class="stat-value">{{ saldoBloqueado() | currencyFormat }}</span>
          <span class="stat-label">Saldo bloqueado</span>
        </div>
      </div>
    </div>

    <!-- Proyectos recientes -->
    <div class="section-header">
      <h2 class="section-title">Proyectos recientes</h2>
      <a routerLink="/cliente/proyectos" class="ver-todos">Ver todos →</a>
    </div>

    <div class="cards-grid">
      @for (p of proyectos().slice(0, 3); track p.idProyecto) {
        <div class="card proyecto-card">
          <div class="proyecto-header">
            <h3>{{ p.titulo }}</h3>
            <span class="badge"
              [class.badge-green]="p.estado === 'ABIERTO'"
              [class.badge-yellow]="p.estado === 'EN_PROGRESO'"
              [class.badge-orange]="p.estado === 'ENTREGA_PENDIENTE'"
              [class.badge-blue]="p.estado === 'EN_REVISION'"
              [class.badge-gray]="p.estado === 'COMPLETADO' || p.estado === 'CANCELADO'">
              {{ p.estado | estadoProyecto }}
            </span>
          </div>
          <p class="proyecto-desc">{{ p.descripcion | slice:0:100 }}...</p>
          <div class="proyecto-footer">
            <span class="presupuesto">{{ p.presupuestoMaximo | currencyFormat }}</span>
            <a [routerLink]="['/cliente/proyectos', p.idProyecto]" class="btn-ver">
              Ver detalles
            </a>
          </div>
        </div>
      } @empty {
        <div class="card empty-card">
          <p>No tienes proyectos aún</p>
          <a routerLink="/cliente/proyectos/nuevo" class="btn-primary">
            Publicar mi primer proyecto
          </a>
        </div>
      }
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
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
      background: linear-gradient(135deg, #0891b2, #0e7490);
      color: white;
      border: none;
    }
    .stat-card.highlight .stat-label { color: #bae6fd; }
    .stat-card.highlight .stat-value { color: white; }
    .stat-icon { font-size: 2rem; }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: #1e1b4b; }
    .stat-label { font-size: 0.8rem; color: #6b7280; }
    .stat-info { display: flex; flex-direction: column; }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .section-title { font-size: 1.1rem; font-weight: 700; color: #1e1b4b; }
    .ver-todos { color: #6366f1; text-decoration: none; font-size: 0.9rem; }
    .proyecto-card { display: flex; flex-direction: column; gap: 0.75rem; }
    .proyecto-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .proyecto-header h3 { color: #1e1b4b; font-size: 1rem; margin: 0; }
    .proyecto-desc { color: #6b7280; font-size: 0.85rem; line-height: 1.5; }
    .proyecto-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
    }
    .presupuesto { font-weight: 700; color: #059669; }
    .btn-ver {
      padding: 0.35rem 0.9rem;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .empty-card {
      text-align: center;
      padding: 2rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      color: #6b7280;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private proyectoService = inject(ProyectoService);
  private saldoService    = inject(SaldoService);
  private contratoService = inject(ContratoService);

  proyectos       = signal<any[]>([]);
  totalProyectos  = signal(0);
  contratosActivos = signal(0);
  saldoDisponible = signal(0);
  saldoBloqueado  = signal(0);

  ngOnInit(): void {
    this.proyectoService.getMisProyectos().subscribe(r => {
      const lista = r.data ?? [];
      this.proyectos.set(lista);
      this.totalProyectos.set(lista.length);
    });
    this.saldoService.getMiSaldo().subscribe(r => {
      this.saldoDisponible.set(r.data?.saldoDisponible ?? 0);
      this.saldoBloqueado.set(r.data?.saldoBloqueado ?? 0);
    });
    this.contratoService.getMisContratos().subscribe(r => {
      const activos = (r.data ?? []).filter((c: any) => c.estado === 'ACTIVO');
      this.contratosActivos.set(activos.length);
    });
  }
}