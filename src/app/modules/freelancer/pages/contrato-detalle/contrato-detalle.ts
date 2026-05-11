import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EntregaService } from '../../../../core/services/entrega';
import { ContratoService } from '../../../../core/services/contrato';
import { Entrega } from '../../../../core/models/entrega';
import { Contrato } from '../../../../core/models/contrato';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-contrato-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, FechaFormatPipe, CurrencyFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📄 Detalle del Contrato</h1>
      <button class="btn-secondary" (click)="router.navigate(['/freelancer/contratos'])">
        ← Volver
      </button>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="detalle-grid">

        <!-- Info contrato -->
        <div class="card info-card">
          <h3>{{ contrato()?.tituloProyecto }}</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Cliente</span>
              <span>{{ contrato()?.nombreCliente }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Monto</span>
              <span class="monto">{{ contrato()?.montoBlockeado ?? 0 | currencyFormat }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Inicio</span>
              <span>{{ contrato()?.fechaInicio ?? '' | fechaFormat }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Estado</span>
              <span class="badge"
                [class.badge-yellow]="contrato()?.estado === 'ACTIVO'"
                [class.badge-green]="contrato()?.estado === 'COMPLETADO'">
                {{ contrato()?.estado }}
              </span>
            </div>
          </div>

          <!-- Subir nueva entrega -->
          @if (contrato()?.estado === 'ACTIVO') {
            <div class="nueva-entrega">
              <h4>📦 Subir nueva entrega</h4>

              @if (error()) {
                <div class="error-alert">⚠️ {{ error() }}</div>
              }
              @if (exito()) {
                <div class="success-alert">✅ {{ exito() }}</div>
              }

              <div class="form-group">
                <label>Descripción del trabajo realizado</label>
                <textarea
                  [(ngModel)]="descripcionEntrega"
                  rows="4"
                  placeholder="Describe detalladamente lo que entregaste..."></textarea>
              </div>
              <div class="form-group">
                <label>URL del archivo <span class="opcional">(opcional)</span></label>
                <input
                  type="url"
                  [(ngModel)]="urlArchivo"
                  placeholder="https://drive.google.com/..." />
              </div>
              <button class="btn-primary btn-full"
                (click)="subirEntrega()"
                [disabled]="loadingEntrega()">
                {{ loadingEntrega() ? 'Subiendo...' : '🚀 Subir entrega' }}
              </button>
            </div>
          }
        </div>

        <!-- Historial de entregas -->
        <div class="card historial-card">
          <h3>📋 Historial de entregas</h3>
          <div class="entregas-lista">
            @for (e of entregas(); track e.idEntrega) {
              <div class="entrega-item"
                [class.aprobada]="e.estado === 'APROBADA'"
                [class.rechazada]="e.estado === 'RECHAZADA'"
                [class.pendiente]="e.estado === 'PENDIENTE'">
                <div class="entrega-header">
                  <span class="entrega-num">Entrega #{{ e.idEntrega }}</span>
                  <span class="badge"
                    [class.badge-yellow]="e.estado === 'PENDIENTE'"
                    [class.badge-green]="e.estado === 'APROBADA'"
                    [class.badge-red]="e.estado === 'RECHAZADA'">
                    {{ e.estado }}
                  </span>
                </div>
                <p class="entrega-desc">{{ e.descripcion }}</p>
                <p class="entrega-fecha">{{ e.fechaEntrega | fechaFormat:'hora' }}</p>
                @if (e.urlArchivo) {
                  <a [href]="e.urlArchivo" target="_blank" class="btn-archivo">
                    📎 Ver archivo
                  </a>
                }
                @if (e.motivoRechazo) {
                  <div class="rechazo-box">
                    <p class="rechazo-label">Motivo del rechazo:</p>
                    <p>{{ e.motivoRechazo }}</p>
                  </div>
                }
              </div>
            } @empty {
              <p class="empty">No hay entregas aún. ¡Sube tu primera entrega!</p>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detalle-grid {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 1.5rem;
      align-items: start;
    }
    h3 { color: #1e1b4b; margin-bottom: 1rem; }
    h4 { color: #374151; margin-bottom: 0.75rem; }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .info-item { display: flex; flex-direction: column; gap: 0.25rem; }
    .info-label { font-size: 0.78rem; color: #9ca3af; font-weight: 600; text-transform: uppercase; }
    .monto { color: #059669; font-weight: 700; font-size: 1.1rem; }
    .nueva-entrega {
      border-top: 1px solid #f3f4f6;
      padding-top: 1.25rem;
    }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
    }
    .success-alert {
      background: #d1fae5;
      border: 1px solid #a7f3d0;
      color: #065f46;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
    }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 0.75rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .opcional { color: #9ca3af; font-weight: 400; }
    .form-group input,
    .form-group textarea {
      padding: 0.7rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      font-family: inherit;
      outline: none;
    }
    .entregas-lista { display: flex; flex-direction: column; gap: 1rem; }
    .entrega-item {
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 1rem;
      border-left: 4px solid #e5e7eb;
    }
    .entrega-item.aprobada  { border-left-color: #10b981; background: #f0fdf4; }
    .entrega-item.rechazada { border-left-color: #ef4444; background: #fef2f2; }
    .entrega-item.pendiente { border-left-color: #f59e0b; background: #fffbeb; }
    .entrega-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .entrega-num { font-weight: 600; color: #374151; }
    .entrega-desc { color: #4b5563; font-size: 0.85rem; margin-bottom: 0.4rem; }
    .entrega-fecha { color: #9ca3af; font-size: 0.78rem; }
    .btn-archivo {
      display: inline-block;
      padding: 0.3rem 0.75rem;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 600;
      margin-top: 0.4rem;
    }
    .rechazo-box {
      background: #fee2e2;
      border-radius: 6px;
      padding: 0.6rem;
      margin-top: 0.5rem;
    }
    .rechazo-label { font-weight: 600; color: #dc2626; font-size: 0.82rem; margin-bottom: 0.25rem; }
    .empty { color: #9ca3af; font-size: 0.9rem; text-align: center; padding: 1rem; }
  `]
})
export class ContratoDetalleComponent implements OnInit {
  private entregaService  = inject(EntregaService);
  private contratoService = inject(ContratoService);
  router = inject(Router);
  private route = inject(ActivatedRoute);

  contrato      = signal<Contrato | null>(null);
  entregas      = signal<Entrega[]>([]);
  loading       = signal(true);
  loadingEntrega = signal(false);
  error         = signal('');
  exito         = signal('');
  descripcionEntrega = '';
  urlArchivo         = '';
  idContrato         = 0;

  ngOnInit(): void {
    this.idContrato = +this.route.snapshot.paramMap.get('id')!;
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.contratoService.getById(this.idContrato).subscribe(r => {
      this.contrato.set(r.data);
    });
    this.entregaService.getPorContrato(this.idContrato).subscribe({
      next: r => { this.entregas.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  subirEntrega(): void {
    this.error.set('');
    this.exito.set('');
    if (!this.descripcionEntrega.trim()) {
      this.error.set('La descripción es obligatoria');
      return;
    }
    this.loadingEntrega.set(true);
    this.entregaService.subir({
      idContrato: this.idContrato,
      descripcion: this.descripcionEntrega,
      urlArchivo: this.urlArchivo || undefined
    }).subscribe({
      next: () => {
        this.loadingEntrega.set(false);
        this.exito.set('Entrega subida exitosamente. El cliente la revisará pronto.');
        this.descripcionEntrega = '';
        this.urlArchivo = '';
        this.cargar();
      },
      error: (err) => {
        this.loadingEntrega.set(false);
        this.error.set(err.error?.message ?? 'Error al subir la entrega');
      }
    });
  }
}