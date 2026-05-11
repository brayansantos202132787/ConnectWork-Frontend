import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PropuestaService } from '../../../../core/services/propuesta';
import { ContratoService } from '../../../../core/services/contrato';
import { SaldoService } from '../../../../core/services/saldo';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyFormatPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">📊 Mi Dashboard</h1>
      <a routerLink="/freelancer/explorar" class="btn-primary">
        🔍 Explorar proyectos
      </a>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card highlight">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <span class="stat-value">{{ saldoDisponible() | currencyFormat }}</span>
          <span class="stat-label">Saldo disponible</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalPropuestas() }}</span>
          <span class="stat-label">Propuestas enviadas</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📄</div>
        <div class="stat-info">
          <span class="stat-value">{{ contratosActivos() }}</span>
          <span class="stat-label">Contratos activos</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <span class="stat-value">{{ contratosCompletados() }}</span>
          <span class="stat-label">Contratos completados</span>
        </div>
      </div>
    </div>

    <!-- Accesos rápidos -->
    <h2 class="section-title">Accesos rápidos</h2>
    <div class="quick-access">
      <a routerLink="/freelancer/explorar" class="quick-card">
        <span>🔍</span>
        <p>Explorar proyectos</p>
      </a>
      <a routerLink="/freelancer/propuestas" class="quick-card">
        <span>📝</span>
        <p>Mis propuestas</p>
      </a>
      <a routerLink="/freelancer/contratos" class="quick-card">
        <span>📄</span>
        <p>Mis contratos</p>
      </a>
      <a routerLink="/freelancer/reportes" class="quick-card">
        <span>📈</span>
        <p>Ver reportes</p>
      </a>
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
      background: linear-gradient(135deg, #059669, #047857);
      color: white;
      border: none;
    }
    .stat-card.highlight .stat-value { color: white; }
    .stat-card.highlight .stat-label { color: #a7f3d0; }
    .stat-icon { font-size: 2rem; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: #1e1b4b; }
    .stat-label { font-size: 0.8rem; color: #6b7280; }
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
    }
    .quick-card span { font-size: 2rem; }
    .quick-card p {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
      text-align: center;
    }
    .quick-card:hover {
      border-color: #059669;
      box-shadow: 0 4px 12px rgba(5,150,105,0.15);
      transform: translateY(-2px);
    }
  `]
})
export class DashboardComponent implements OnInit {
  private propuestaService = inject(PropuestaService);
  private contratoService  = inject(ContratoService);
  private saldoService     = inject(SaldoService);

  saldoDisponible      = signal(0);
  totalPropuestas      = signal(0);
  contratosActivos     = signal(0);
  contratosCompletados = signal(0);

  ngOnInit(): void {
    this.saldoService.getMiSaldo().subscribe(r => {
      this.saldoDisponible.set(r.data?.saldoDisponible ?? 0);
    });
    this.propuestaService.getMisPropuestas().subscribe(r => {
      this.totalPropuestas.set(r.data?.length ?? 0);
    });
    this.contratoService.getMisContratos().subscribe(r => {
      const lista = r.data ?? [];
      this.contratosActivos.set(lista.filter((c: any) => c.estado === 'ACTIVO').length);
      this.contratosCompletados.set(lista.filter((c: any) => c.estado === 'COMPLETADO').length);
    });
  }
}