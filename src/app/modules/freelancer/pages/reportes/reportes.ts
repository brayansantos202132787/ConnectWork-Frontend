import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../../../core/services/reporte';
import { SaldoService } from '../../../../core/services/saldo';
import { PdfService } from '../../../../core/services/pdf';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyFormatPipe,
            FechaFormatPipe, StarRatingComponent, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📈 Mis Reportes</h1>
    </div>

    <!-- Saldo actual -->
    <div class="saldo-banner">
      <span>💰 Saldo disponible:</span>
      <strong>{{ saldo() | currencyFormat }}</strong>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab" [class.active]="tabActivo() === 'contratos'"
        (click)="tabActivo.set('contratos')">✅ Contratos</button>
      <button class="tab" [class.active]="tabActivo() === 'propuestas'"
        (click)="tabActivo.set('propuestas')">📝 Propuestas</button>
      <button class="tab" [class.active]="tabActivo() === 'categorias'"
        (click)="tabActivo.set('categorias'); cargarCategorias()">📁 Top categorías</button>
    </div>

    @if (tabActivo() !== 'categorias') {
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
          <button class="btn-primary" (click)="cargar()">🔍 Generar</button>
        </div>
      </div>
    }

    @if (loading()) {
      <app-loading />
    } @else {

      @if (tabActivo() === 'contratos') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>✅ Contratos completados</h3>
            <button class="btn-pdf" (click)="exportarContratos()">📄 PDF</button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>Proyecto</th>
                <th>Cliente</th>
                <th>Monto recibido</th>
                <th>Calificación</th>
              </tr>
            </thead>
            <tbody>
              @for (r of contratos(); track r.proyecto) {
                <tr>
                  <td>{{ r.proyecto }}</td>
                  <td>{{ r.cliente }}</td>
                  <td class="monto-cell">{{ r.montoRecibido | currencyFormat }}</td>
                  <td>
                    <app-star-rating
                      [valor]="r.calificacion"
                      [soloLectura]="true"
                      [mostrarValor]="true" />
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty">Sin contratos completados</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tabActivo() === 'propuestas') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>📝 Propuestas enviadas</h3>
            <button class="btn-pdf" (click)="exportarPropuestas()">📄 PDF</button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>Proyecto</th>
                <th>Monto ofertado</th>
                <th>Plazo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              @for (r of propuestas(); track r.proyecto) {
                <tr>
                  <td>{{ r.proyecto }}</td>
                  <td class="monto-cell">{{ r.montoOfertado | currencyFormat }}</td>
                  <td>{{ r.plazoEntregaDias }} días</td>
                  <td>
                    <span class="badge"
                      [class.badge-yellow]="r.estado === 'PENDIENTE'"
                      [class.badge-green]="r.estado === 'ACEPTADA'"
                      [class.badge-red]="r.estado === 'RECHAZADA'">
                      {{ r.estado }}
                    </span>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty">Sin propuestas</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (tabActivo() === 'categorias') {
        <div class="card reporte-card">
          <div class="reporte-header">
            <h3>📁 Top 5 categorías trabajadas</h3>
            <button class="btn-pdf" (click)="exportarCategorias()">📄 PDF</button>
          </div>
          <table class="tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Categoría</th>
                <th>Contratos</th>
                <th>Total ingresos</th>
              </tr>
            </thead>
            <tbody>
              @for (r of categorias(); track r.categoria; let i = $index) {
                <tr>
                  <td>{{ i + 1 }}</td>
                  <td>{{ r.categoria }}</td>
                  <td>{{ r.contratos }}</td>
                  <td class="monto-cell">{{ r.totalIngresos | currencyFormat }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty">Sin datos</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    }
  `,
  styles: [`
    .saldo-banner {
      background: linear-gradient(135deg, #059669, #047857);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 1rem;
    }
    .saldo-banner strong { font-size: 1.4rem; }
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
    .tab.active { background: #059669; color: white; border-color: #059669; }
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
  private saldoService   = inject(SaldoService);
  private pdfService     = inject(PdfService);

  saldo      = signal(0);
  contratos  = signal<any[]>([]);
  propuestas = signal<any[]>([]);
  categorias = signal<any[]>([]);
  loading    = signal(false);
  tabActivo  = signal('contratos');
  desde = '';
  hasta = '';

  ngOnInit(): void {
    const hoy    = new Date();
    const inicio = new Date(hoy.getFullYear(), 0, 1);
    this.hasta   = hoy.toISOString().split('T')[0];
    this.desde   = inicio.toISOString().split('T')[0];
    this.saldoService.getMiSaldo().subscribe(r => {
      this.saldo.set(r.data?.saldoDisponible ?? 0);
    });
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    const filtro = { desde: this.desde, hasta: this.hasta };
    this.reporteService.contratosFreelancer(filtro).subscribe(r => {
      this.contratos.set(r.data ?? []);
    });
    this.reporteService.propuestasFreelancer(filtro).subscribe(r => {
      this.propuestas.set(r.data ?? []);
      this.loading.set(false);
    });
  }

  cargarCategorias(): void {
    this.loading.set(true);
    this.reporteService.topCatFreelancer().subscribe(r => {
      this.categorias.set(r.data ?? []);
      this.loading.set(false);
    });
  }

  exportarContratos(): void {
    const cols  = ['Proyecto', 'Cliente', 'Monto recibido', 'Calificación'];
    const filas = this.contratos().map(r => [
      r.proyecto, r.cliente, `Q ${r.montoRecibido}`, `${r.calificacion}/5`
    ]);
    this.pdfService.exportarTabla('Contratos Completados', cols, filas);
  }

  exportarPropuestas(): void {
    const cols  = ['Proyecto', 'Monto ofertado', 'Plazo', 'Estado'];
    const filas = this.propuestas().map(r => [
      r.proyecto, `Q ${r.montoOfertado}`, `${r.plazoEntregaDias} días`, r.estado
    ]);
    this.pdfService.exportarTabla('Propuestas Enviadas', cols, filas);
  }

  exportarCategorias(): void {
    const cols  = ['#', 'Categoría', 'Contratos', 'Total ingresos'];
    const filas = this.categorias().map((r, i) => [
      i + 1, r.categoria, r.contratos, `Q ${r.totalIngresos}`
    ]);
    this.pdfService.exportarTabla('Top Categorías', cols, filas);
  }
}