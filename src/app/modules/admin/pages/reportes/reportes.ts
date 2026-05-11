import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../../../core/services/reporte';
import { PdfService } from '../../../../core/services/pdf';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📈 Reportes del Administrador</h1>
    </div>

    <!-- Filtro de fechas -->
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
        <button class="btn-primary" (click)="cargarReportes()">
          🔍 Generar reportes
        </button>
      </div>
    </div>

    @if (loading()) {
      <app-loading mensaje="Generando reportes..." />
    } @else {

      <!-- Top Freelancers -->
      <div class="card reporte-card">
        <div class="reporte-header">
          <h3>🏆 Top 5 Freelancers</h3>
          <button class="btn-pdf" (click)="exportarTopFreelancers()">
            📄 Exportar PDF
          </button>
        </div>
        <table class="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Freelancer</th>
              <th>Contratos</th>
              <th>Total generado</th>
              <th>Comisión plataforma</th>
            </tr>
          </thead>
          <tbody>
            @for (r of topFreelancers(); track r.nombreCompleto; let i = $index) {
              <tr>
                <td>{{ i + 1 }}</td>
                <td>{{ r.nombreCompleto }}</td>
                <td>{{ r.contratosCompletados }}</td>
                <td>{{ r.totalGenerado | currencyFormat }}</td>
                <td>{{ r.comisionPlataforma | currencyFormat }}</td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="empty">Sin datos</td></tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Top Categorías -->
      <div class="card reporte-card">
        <div class="reporte-header">
          <h3>📁 Top 5 Categorías</h3>
          <button class="btn-pdf" (click)="exportarTopCategorias()">
            📄 Exportar PDF
          </button>
        </div>
        <table class="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Categoría</th>
              <th>Contratos</th>
              <th>Total comisiones</th>
            </tr>
          </thead>
          <tbody>
            @for (r of topCategorias(); track r.categoria; let i = $index) {
              <tr>
                <td>{{ i + 1 }}</td>
                <td>{{ r.categoria }}</td>
                <td>{{ r.totalContratos }}</td>
                <td>{{ r.totalComisiones | currencyFormat }}</td>
              </tr>
            } @empty {
              <tr><td colspan="4" class="empty">Sin datos</td></tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Ingresos totales -->
      <div class="card reporte-card">
        <div class="reporte-header">
          <h3>💰 Ingresos Totales de la Plataforma</h3>
          <button class="btn-pdf" (click)="exportarIngresos()">
            📄 Exportar PDF
          </button>
        </div>
        <div class="ingresos-grid">
          <div class="ingreso-stat">
            <span class="ingreso-valor">{{ ingresos()?.contratosCompletados ?? 0 }}</span>
            <span class="ingreso-label">Contratos completados</span>
          </div>
          <div class="ingreso-stat highlight">
            <span class="ingreso-valor">
              {{ ingresos()?.totalComisiones ?? 0 | currencyFormat }}
            </span>
            <span class="ingreso-label">Total en comisiones</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .filtros-card { margin-bottom: 1.5rem; }
    .filtros-row {
      display: flex;
      gap: 1rem;
      align-items: flex-end;
    }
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
    .empty { text-align: center; color: #9ca3af; padding: 1rem; }
    .ingresos-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .ingreso-stat {
      background: #f5f3ff;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .ingreso-stat.highlight {
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
    }
    .ingreso-valor {
      font-size: 2rem;
      font-weight: 800;
      color: #1e1b4b;
    }
    .ingreso-stat.highlight .ingreso-valor { color: white; }
    .ingreso-label { font-size: 0.85rem; color: #6b7280; }
    .ingreso-stat.highlight .ingreso-label { color: #c7d2fe; }
  `]
})
export class ReportesComponent implements OnInit {
  private reporteService = inject(ReporteService);
  private pdfService     = inject(PdfService);

  topFreelancers = signal<any[]>([]);
  topCategorias  = signal<any[]>([]);
  ingresos       = signal<any>(null);
  loading        = signal(false);

  desde = '';
  hasta = '';

  ngOnInit(): void {
    const hoy   = new Date();
    const inicio = new Date(hoy.getFullYear(), 0, 1);
    this.hasta = hoy.toISOString().split('T')[0];
    this.desde = inicio.toISOString().split('T')[0];
    this.cargarReportes();
  }

  cargarReportes(): void {
    if (!this.desde || !this.hasta) return;
    this.loading.set(true);
    const filtro = { desde: this.desde, hasta: this.hasta };

    this.reporteService.topFreelancers(filtro).subscribe(r => {
      this.topFreelancers.set(r.data ?? []);
    });
    this.reporteService.topCategorias(filtro).subscribe(r => {
      this.topCategorias.set(r.data ?? []);
    });
    this.reporteService.ingresosPlataforma(filtro).subscribe(r => {
      this.ingresos.set(r.data);
      this.loading.set(false);
    });
  }

  exportarTopFreelancers(): void {
    const cols  = ['#', 'Freelancer', 'Contratos', 'Total generado', 'Comisión'];
    const filas = this.topFreelancers().map((r, i) => [
      i + 1, r.nombreCompleto, r.contratosCompletados,
      `Q ${r.totalGenerado}`, `Q ${r.comisionPlataforma}`
    ]);
    this.pdfService.exportarTabla('Top 5 Freelancers', cols, filas);
  }

  exportarTopCategorias(): void {
    const cols  = ['#', 'Categoría', 'Contratos', 'Total comisiones'];
    const filas = this.topCategorias().map((r, i) => [
      i + 1, r.categoria, r.totalContratos, `Q ${r.totalComisiones}`
    ]);
    this.pdfService.exportarTabla('Top 5 Categorías', cols, filas);
  }

  exportarIngresos(): void {
    const ing   = this.ingresos();
    const cols  = ['Contratos completados', 'Total comisiones'];
    const filas = [[ing?.contratosCompletados ?? 0, `Q ${ing?.totalComisiones ?? 0}`]];
    this.pdfService.exportarTabla('Ingresos de la Plataforma', cols, filas);
  }
}