import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PropuestaService } from '../../../../core/services/propuesta';
import { Propuesta } from '../../../../core/models/propuesta';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating';

@Component({
  selector: 'app-propuestas',
  standalone: true,
  imports: [CommonModule, CurrencyFormatPipe, LoadingComponent,
            ConfirmDialogComponent, StarRatingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📋 Propuestas recibidas</h1>
      <button class="btn-secondary" (click)="router.navigate(['/cliente/proyectos'])">
        ← Volver
      </button>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      @if (propuestas().length === 0) {
        <div class="card empty-card">
          <p>No hay propuestas para este proyecto aún</p>
        </div>
      } @else {
        <div class="propuestas-lista">
          @for (p of propuestas(); track p.idPropuesta) {
            <div class="card propuesta-card"
              [class.aceptada]="p.estado === 'ACEPTADA'"
              [class.rechazada]="p.estado === 'RECHAZADA'">

              <div class="propuesta-header">
                <div class="freelancer-info">
                  <div class="avatar">
                    {{ p.nombreFreelancer?.charAt(0) }}
                  </div>
                  <div>
                    <h3>{{ p.nombreFreelancer }}</h3>
                    <app-star-rating
                      [valor]="p.calificacionPromedio ?? 0"
                      [soloLectura]="true"
                      [mostrarValor]="true" />
                  </div>
                </div>
                <span class="badge"
                  [class.badge-yellow]="p.estado === 'PENDIENTE'"
                  [class.badge-green]="p.estado === 'ACEPTADA'"
                  [class.badge-red]="p.estado === 'RECHAZADA'">
                  {{ p.estado }}
                </span>
              </div>

              <div class="propuesta-detalles">
                <div class="detalle-item">
                  <span class="detalle-label">Monto ofertado</span>
                  <span class="detalle-valor monto">
                    {{ p.montoOfertado | currencyFormat }}
                  </span>
                </div>
                <div class="detalle-item">
                  <span class="detalle-label">Plazo de entrega</span>
                  <span class="detalle-valor">{{ p.plazoEntregaDias }} días</span>
                </div>
              </div>

              <div class="carta">
                <p class="carta-label">Carta de presentación</p>
                <p class="carta-texto">{{ p.cartaPresentacion }}</p>
              </div>

              @if (p.estado === 'PENDIENTE') {
                <div class="propuesta-actions">
                  <button class="btn-success"
                    (click)="confirmarAceptar(p)">
                    ✅ Aceptar propuesta
                  </button>
                  <button class="btn-danger"
                    (click)="rechazarPropuesta(p.idPropuesta)">
                    ❌ Rechazar
                  </button>
                </div>
              }
            </div>
          }
        </div>
      }
    }

    <app-confirm-dialog
      [visible]="showDialog()"
      titulo="Aceptar propuesta"
      [mensaje]="mensajeDialog()"
      (confirmar)="aceptarPropuesta()"
      (cancelar)="showDialog.set(false)" />
  `,
  styles: [`
    .propuestas-lista {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .propuesta-card { border-left: 4px solid #e5e7eb; }
    .propuesta-card.aceptada { border-left-color: #10b981; }
    .propuesta-card.rechazada { border-left-color: #ef4444; opacity: 0.7; }
    .propuesta-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    .freelancer-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.3rem;
      font-weight: 700;
    }
    .freelancer-info h3 { color: #1e1b4b; margin: 0 0 0.25rem; }
    .propuesta-detalles {
      display: flex;
      gap: 2rem;
      background: #f9fafb;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }
    .detalle-item { display: flex; flex-direction: column; gap: 0.25rem; }
    .detalle-label { font-size: 0.78rem; color: #9ca3af; font-weight: 600; }
    .detalle-valor { font-size: 1rem; font-weight: 600; color: #1e1b4b; }
    .monto { color: #059669; font-size: 1.2rem; }
    .carta-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: #6b7280;
      margin-bottom: 0.4rem;
    }
    .carta-texto {
      color: #374151;
      font-size: 0.9rem;
      line-height: 1.6;
    }
    .propuesta-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    .btn-success {
      padding: 0.6rem 1.5rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-danger {
      padding: 0.6rem 1.5rem;
      background: #ef4444;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
    .empty-card {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }
  `]
})
export class PropuestasComponent implements OnInit {
  private propuestaService = inject(PropuestaService);
  router = inject(Router);
  private route = inject(ActivatedRoute);

  propuestas         = signal<Propuesta[]>([]);
  loading            = signal(true);
  showDialog         = signal(false);
  mensajeDialog      = signal('');
  propuestaSeleccionada = signal<Propuesta | null>(null);
  idProyecto         = 0;

  ngOnInit(): void {
    this.idProyecto = +this.route.snapshot.paramMap.get('idProyecto')!;
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.propuestaService.getPorProyecto(this.idProyecto).subscribe({
      next: r => { this.propuestas.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  confirmarAceptar(p: Propuesta): void {
    this.propuestaSeleccionada.set(p);
    this.mensajeDialog.set(
      `¿Aceptar la propuesta de ${p.nombreFreelancer} por ${p.montoOfertado}? Este monto se bloqueará de tu saldo.`
    );
    this.showDialog.set(true);
  }

  aceptarPropuesta(): void {
    const p = this.propuestaSeleccionada();
    if (!p) return;
    this.showDialog.set(false);
    this.propuestaService.aceptar(p.idPropuesta).subscribe({
      next: () => {
        this.cargar();
        this.router.navigate(['/cliente/proyectos']);
      },
      error: (err) => alert(err.error?.message ?? 'Error al aceptar')
    });
  }

  rechazarPropuesta(id: number): void {
    this.propuestaService.rechazar(id).subscribe({
      next: () => this.cargar()
    });
  }
}
