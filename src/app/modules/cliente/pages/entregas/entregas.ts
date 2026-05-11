import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EntregaService } from '../../../../core/services/entrega';
import { ContratoService } from '../../../../core/services/contrato';
import { CalificacionService } from '../../../../core/services/calificacion';
import { Entrega } from '../../../../core/models/entrega';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating';

@Component({
  selector: 'app-entregas',
  standalone: true,
  imports: [CommonModule, FormsModule, FechaFormatPipe,
            LoadingComponent, StarRatingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📦 Entregas del contrato</h1>
      <button class="btn-secondary" (click)="router.navigate(['/cliente/proyectos'])">
        ← Volver
      </button>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="entregas-lista">
        @for (e of entregas(); track e.idEntrega) {
          <div class="card entrega-card"
            [class.aprobada]="e.estado === 'APROBADA'"
            [class.rechazada]="e.estado === 'RECHAZADA'"
            [class.pendiente]="e.estado === 'PENDIENTE'">

            <div class="entrega-header">
              <div>
                <h3>Entrega #{{ e.idEntrega }}</h3>
                <p class="fecha">📅 {{ e.fechaEntrega | fechaFormat:'hora' }}</p>
              </div>
              <span class="badge"
                [class.badge-yellow]="e.estado === 'PENDIENTE'"
                [class.badge-green]="e.estado === 'APROBADA'"
                [class.badge-red]="e.estado === 'RECHAZADA'">
                {{ e.estado }}
              </span>
            </div>

            <p class="descripcion">{{ e.descripcion }}</p>

            @if (e.urlArchivo) {
              <a [href]="e.urlArchivo" target="_blank" class="btn-archivo">
                📎 Ver archivo adjunto
              </a>
            }

            @if (e.motivoRechazo) {
              <div class="rechazo-info">
                <p class="rechazo-label">Motivo de rechazo:</p>
                <p>{{ e.motivoRechazo }}</p>
              </div>
            }

            @if (e.estado === 'PENDIENTE') {
              <div class="entrega-actions">
                <button class="btn-success" (click)="aprobarEntrega(e.idEntrega)">
                  ✅ Aprobar entrega
                </button>
                <button class="btn-rechazar" (click)="entregaARechazar.set(e.idEntrega)">
                  ❌ Rechazar entrega
                </button>
                <button class="btn-cancelar" (click)="mostrarCancelar.set(true)">
                  🚫 Cancelar contrato
                </button>
              </div>

              @if (entregaARechazar() === e.idEntrega) {
                <div class="rechazo-form">
                  <div class="form-group">
                    <label>Motivo del rechazo (obligatorio)</label>
                    <textarea [(ngModel)]="motivoRechazo" rows="3"
                      placeholder="Indica por qué rechazas la entrega..."></textarea>
                  </div>
                  <div class="form-actions">
                    <button class="btn-secondary"
                      (click)="entregaARechazar.set(0)">Cancelar</button>
                    <button class="btn-danger" (click)="rechazarEntrega(e.idEntrega)">
                      Confirmar rechazo
                    </button>
                  </div>
                </div>
              }
            }
          </div>
        } @empty {
          <div class="card empty-card">
            <p>No hay entregas registradas aún</p>
          </div>
        }
      </div>

      <!-- Cancelar contrato -->
      @if (mostrarCancelar()) {
        <div class="card cancelar-card">
          <h3>🚫 Cancelar contrato</h3>
          <p class="aviso">El monto bloqueado será devuelto a tu saldo.</p>
          <div class="form-group">
            <label>Motivo de cancelación (obligatorio)</label>
            <textarea [(ngModel)]="motivoCancelacion" rows="3"
              placeholder="Indica el motivo de cancelación..."></textarea>
          </div>
          <div class="form-actions">
            <button class="btn-secondary" (click)="mostrarCancelar.set(false)">
              Volver
            </button>
            <button class="btn-danger" (click)="cancelarContrato()">
              Confirmar cancelación
            </button>
          </div>
        </div>
      }

      <!-- Calificar freelancer -->
      @if (mostrarCalificar()) {
        <div class="card calificar-card">
          <h3>⭐ Califica al freelancer</h3>
          <p>El trabajo fue completado. ¿Cómo calificarías al freelancer?</p>
          <app-star-rating
            [valor]="estrellas()"
            (valorChange)="estrellas.set($event)" />
          <div class="form-group" style="margin-top: 1rem">
            <label>Comentario (opcional)</label>
            <textarea [(ngModel)]="comentarioCalif" rows="3"
              placeholder="Comparte tu experiencia..."></textarea>
          </div>
          <button class="btn-primary" (click)="calificar()">
            Enviar calificación
          </button>
        </div>
      }
    }
  `,
  styles: [`
    .entregas-lista { display: flex; flex-direction: column; gap: 1.25rem; }
    .entrega-card { border-left: 4px solid #e5e7eb; }
    .entrega-card.aprobada  { border-left-color: #10b981; }
    .entrega-card.rechazada { border-left-color: #ef4444; }
    .entrega-card.pendiente { border-left-color: #f59e0b; }
    .entrega-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }
    .entrega-header h3 { color: #1e1b4b; margin: 0; }
    .fecha { color: #9ca3af; font-size: 0.82rem; margin: 0.25rem 0 0; }
    .descripcion { color: #374151; font-size: 0.9rem; line-height: 1.6; margin-bottom: 0.75rem; }
    .btn-archivo {
      display: inline-block;
      padding: 0.4rem 1rem;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 0.75rem;
    }
    .rechazo-info {
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 0.75rem;
      margin-bottom: 0.75rem;
    }
    .rechazo-label {
      font-weight: 600;
      color: #dc2626;
      font-size: 0.85rem;
      margin-bottom: 0.25rem;
    }
    .entrega-actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-top: 0.75rem;
    }
    .btn-success {
      padding: 0.5rem 1.25rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .btn-rechazar {
      padding: 0.5rem 1.25rem;
      background: #fef3c7;
      color: #92400e;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .btn-cancelar {
      padding: 0.5rem 1.25rem;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .rechazo-form {
      margin-top: 1rem;
      padding: 1rem;
      background: #fafafa;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 0.75rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group textarea {
      padding: 0.7rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      font-family: inherit;
      outline: none;
    }
    .form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
    .cancelar-card { margin-top: 1.5rem; border: 1px solid #fecaca; }
    .cancelar-card h3 { color: #dc2626; margin-bottom: 0.5rem; }
    .aviso { color: #6b7280; font-size: 0.85rem; margin-bottom: 1rem; }
    .calificar-card { margin-top: 1.5rem; border: 1px solid #a7f3d0; }
    .calificar-card h3 { color: #059669; margin-bottom: 0.5rem; }
    .calificar-card p { color: #6b7280; font-size: 0.9rem; margin-bottom: 1rem; }
    .empty-card { text-align: center; padding: 2rem; color: #6b7280; }
  `]
})
export class EntregasComponent implements OnInit {
  private entregaService     = inject(EntregaService);
  private contratoService    = inject(ContratoService);
  private calificacionService = inject(CalificacionService);
  router = inject(Router);
  private route = inject(ActivatedRoute);

  entregas         = signal<Entrega[]>([]);
  loading          = signal(true);
  mostrarCancelar  = signal(false);
  mostrarCalificar = signal(false);
  entregaARechazar = signal(0);
  estrellas        = signal(0);
  motivoRechazo    = '';
  motivoCancelacion = '';
  comentarioCalif  = '';
  idContrato       = 0;

  ngOnInit(): void {
    this.idContrato = +this.route.snapshot.paramMap.get('idContrato')!;
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.entregaService.getPorContrato(this.idContrato).subscribe({
      next: r => { this.entregas.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  aprobarEntrega(idEntrega: number): void {
    this.entregaService.aprobar(idEntrega).subscribe({
      next: () => {
        this.mostrarCalificar.set(true);
        this.cargar();
      },
      error: (err) => alert(err.error?.message ?? 'Error al aprobar')
    });
  }

  rechazarEntrega(idEntrega: number): void {
    if (!this.motivoRechazo.trim()) {
      alert('El motivo del rechazo es obligatorio');
      return;
    }
    this.entregaService.rechazar(idEntrega, this.motivoRechazo).subscribe({
      next: () => {
        this.motivoRechazo = '';
        this.entregaARechazar.set(0);
        this.cargar();
      },
      error: (err) => alert(err.error?.message ?? 'Error al rechazar')
    });
  }

  cancelarContrato(): void {
    if (!this.motivoCancelacion.trim()) {
      alert('El motivo de cancelación es obligatorio');
      return;
    }
    this.contratoService.cancelar(this.idContrato, this.motivoCancelacion).subscribe({
      next: () => this.router.navigate(['/cliente/proyectos']),
      error: (err) => alert(err.error?.message ?? 'Error al cancelar')
    });
  }

  calificar(): void {
    if (this.estrellas() === 0) {
      alert('Selecciona una calificación');
      return;
    }
    this.calificacionService.calificar({
      idContrato: this.idContrato,
      estrellas: this.estrellas(),
      comentario: this.comentarioCalif
    }).subscribe({
      next: () => {
        this.mostrarCalificar.set(false);
        this.router.navigate(['/cliente/proyectos']);
      }
    });
  }
}