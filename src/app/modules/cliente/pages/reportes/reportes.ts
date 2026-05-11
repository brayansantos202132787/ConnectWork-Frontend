import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../../../core/services/reporte';
import { PdfService } from '../../../../core/services/pdf';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { EstadoProyectoPipe } from '../../../../shared/pipes/estado-proyecto-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyFormatPipe,
            FechaFormatPipe, EstadoProyectoPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📈 Mis Reportes</h1>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab" [class.active]="tabActivo() === 'proyectos'"
        (click)="tabActivo.set('proyectos')">📂 Proyectos</button>
      <button class="tab" [class.active]="tabActivo() === 'recargas'"
        (click)="tabActivo.set('recargas'); cargarRecargas()">💳 Recargas</button>
      <button class="tab" [class.active]="tabActivo() === 'gasto'"
        (click)="tabActivo.set('gasto')">💰 Gasto por categoría</button>
    </div>

    <!-- Filtro de fechas -->
    @if (tabActivo() !== 'recargas') {
      <div class="card filtros-card">
        <div class="filtros-row">
          <div class="form-group">
            <label>Desde</label>
            <input type="date" [(ngModel)]="desde" />
          </div>
          <div class="form-group">
            <label>Hasta</label>
            <input type="date" [(ngModel)]="hasta" />
          </div>
          <button class="btn-primary" (click)="cargar()">
            🔍 Generar
          </button>
        </div>
      </div>
    }

    @if (loading()) {
      <app-loading />
    } @else {

      <!-- Proyectos -->
      @if (tabActivo() === 'proyectos') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>📂 Historial de proyectos</h3>
            <button class="btn-pdf" (click)="exportarProyectos()">
              📄 Exportar PDF
            </button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>Proyecto</th>
                <th>Estado</th>
                <th>Presupuesto</th>
                <th>Freelancer</th>
              </tr>
            </thead>
            <tbody>
              @for (r of proyectos(); track r.titulo) {
                <tr>
                  <td>{{ r.titulo }}</td>
                  <td>
                    <span class="badge badge-blue">{{ r.estado }}</span>
                  </td>
                  <td>{{ r.presupuestoMaximo | currencyFormat }}</td>
                  <td>{{ r.freelancer ?? '—' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty">Sin datos</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Recargas -->
      @if (tabActivo() === 'recargas') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>💳 Historial de recargas</h3>
            <button class="btn-pdf" (click)="exportarRecargas()">
              📄 Exportar PDF
            </button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>Monto</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              @for (r of recargas(); track r.idRecarga) {
                <tr>
                  <td class="monto-cell">{{ r.monto | currencyFormat }}</td>
                  <td>{{ r.fechaRecarga | fechaFormat:'hora' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="2" class="empty">Sin recargas</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Gasto por categoría -->
      @if (tabActivo() === 'gasto') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>💰 Gasto por categoría</h3>
            <button class="btn-pdf" (click)="exportarGasto()">
              📄 Exportar PDF
            </button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Contratos</th>
                <th>Total gastado</th>
              </tr>
            </thead>
            <tbody>
              @for (r of gastoCategoria(); track r.categoria) {
                <tr>
                  <td>{{ r.categoria }}</td>
                  <td>{{ r.contratos }}</td>
                  <td class="monto-cell">{{ r.totalGastado | currencyFormat }}</td>
                </tr>
              } @empty {
                <tr><td colspan="3" class="empty">Sin datos</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    }
  `,
  styles: [`
    .tabs { display: flex; gap: 0.5rem; margin-bottom: 1.25rem; }
    .tab {
      padding: 0.6rem 1.25rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: white;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s;
    }
    .tab.active { background: #6366f1; color: white; border-color: #6366f1; }
    .filtros-card { margin-bottom: 1.25rem; }
    .filtros-row { display: flex; gap: 1rem; align-items: flex-end; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group input {
      padding: 0.6rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
    }
    .reporte-card { margin-bottom: 1.5rem; }
    .reporte-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .reporte-header h3 { color: #1e1b4b; }
    .btn-pdf {
      padding: 0.4rem 1rem;
      background: #ef4444;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .monto-cell { font-weight: 600; color: #059669; }
    .empty { text-align: center; color: #9ca3af; padding: 1rem; }
  `]
})
export class ReportesComponent implements OnInit {
  private reporteService = inject(ReporteService);
  private pdfService     = inject(PdfService);

  proyectos     = signal<any[]>([]);
  recargas      = signal<any[]>([]);
  gastoCategoria = signal<any[]>([]);
  loading       = signal(false);
  tabActivo     = signal('proyectos');

  desde = '';
  hasta = '';

  ngOnInit(): void {
    const hoy    = new Date();
    const inicio = new Date(hoy.getFullYear(), 0, 1);
    this.hasta   = hoy.toISOString().split('T')[0];
    this.desde   = inicio.toISOString().split('T')[0];
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    const filtro = { desde: this.desde, hasta: this.hasta };

    this.reporteService.proyectosCliente(filtro).subscribe(r => {
      this.proyectos.set(r.data ?? []);
    });
    this.reporteService.gastoCategoria(filtro).subscribe(r => {
      this.gastoCategoria.set(r.data ?? []);
      this.loading.set(false);
    });
  }

  cargarRecargas(): void {
    this.loading.set(true);
    this.reporteService.recargasCliente().subscribe(r => {
      this.recargas.set(r.data ?? []);
      this.loading.set(false);
    });
  }

  exportarProyectos(): void {
    const cols  = ['Proyecto', 'Estado', 'Presupuesto', 'Freelancer'];
    const filas = this.proyectos().map(r => [
      r.titulo, r.estado, `Q ${r.presupuestoMaximo}`, r.freelancer ?? '—'
    ]);
    this.pdfService.exportarTabla('Historial de Proyectos', cols, filas);
  }

  exportarRecargas(): void {
    const cols  = ['Monto', 'Fecha'];
    const filas = this.recargas().map(r => [`Q ${r.monto}`, r.fechaRecarga]);
    this.pdfService.exportarTabla('Historial de Recargas', cols, filas);
  }

  exportarGasto(): void {
    const cols  = ['Categoría', 'Contratos', 'Total gastado'];
    const filas = this.gastoCategoria().map(r => [
      r.categoria, r.contratos, `Q ${r.totalGastado}`
    ]);
    this.pdfService.exportarTabla('Gasto por Categoría', cols, filas);
  }
}