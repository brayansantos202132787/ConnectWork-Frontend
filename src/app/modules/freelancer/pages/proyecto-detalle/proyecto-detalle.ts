import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProyectoService } from '../../../../core/services/proyecto';
import { PropuestaService } from '../../../../core/services/propuesta';
import { HabilidadService } from '../../../../core/services/habilidad';
import { Proyecto } from '../../../../core/models/proyecto';
import { Habilidad } from '../../../../core/models/habilidad';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-proyecto-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyFormatPipe, FechaFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <button class="btn-secondary" (click)="router.navigate(['/freelancer/explorar'])">
        ← Volver
      </button>
    </div>

    @if (loading()) {
      <app-loading />
    } @else if (proyecto()) {
      <div class="detalle-grid">

        <!-- Info del proyecto -->
        <div class="card proyecto-info">
          <div class="proyecto-header">
            <h2>{{ proyecto()!.titulo }}</h2>
            <span class="presupuesto">{{ proyecto()!.presupuestoMaximo | currencyFormat }}</span>
          </div>

          <div class="meta-row">
            <span class="meta-item">👤 {{ proyecto()!.nombreCliente }}</span>
            <span class="meta-item">📅 {{ proyecto()!.fechaLimite | fechaFormat }}</span>
            <span class="meta-item">📁 {{ proyecto()!.nombreCategoria }}</span>
          </div>

          <div class="descripcion-section">
            <h4>Descripción del proyecto</h4>
            <p>{{ proyecto()!.descripcion }}</p>
          </div>

          @if (habilidadesRequeridas().length > 0) {
            <div class="habilidades-section">
              <h4>Habilidades requeridas</h4>
              <div class="habilidades-tags">
                @for (h of habilidadesRequeridas(); track h.idHabilidad) {
                  <span class="hab-tag">{{ h.nombre }}</span>
                }
              </div>
            </div>
          }
        </div>

        <!-- Formulario de propuesta -->
        <div class="card propuesta-form">
          <h3>📝 Enviar propuesta</h3>

          @if (enviada()) {
            <div class="success-alert">
              ✅ ¡Propuesta enviada exitosamente!
            </div>
          } @else {
            @if (error()) {
              <div class="error-alert">⚠️ {{ error() }}</div>
            }

            <div class="form-group">
              <label>Monto ofertado (Q)</label>
              <input
                type="number"
                [(ngModel)]="propuesta.montoOfertado"
                [max]="proyecto()!.presupuestoMaximo"
                min="1"
                placeholder="0.00" />
              <small>Máximo: {{ proyecto()!.presupuestoMaximo | currencyFormat }}</small>
            </div>

            <div class="form-group">
              <label>Plazo de entrega (días)</label>
              <input
                type="number"
                [(ngModel)]="propuesta.plazoEntregaDias"
                min="1"
                placeholder="Ej: 15" />
            </div>

            <div class="form-group">
              <label>Carta de presentación</label>
              <textarea
                [(ngModel)]="propuesta.cartaPresentacion"
                rows="6"
                placeholder="Describe cómo abordarías este proyecto, tu experiencia relevante..."></textarea>
            </div>

            <button
              class="btn-primary btn-full"
              (click)="enviarPropuesta()"
              [disabled]="loadingEnvio()">
              {{ loadingEnvio() ? 'Enviando...' : '🚀 Enviar propuesta' }}
            </button>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .detalle-grid {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 1.5rem;
      align-items: start;
    }
    .proyecto-info h2 {
      color: #1e1b4b;
      font-size: 1.4rem;
      margin-bottom: 0.5rem;
    }
    .proyecto-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    .presupuesto {
      font-size: 1.3rem;
      font-weight: 700;
      color: #059669;
      white-space: nowrap;
    }
    .meta-row {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #f3f4f6;
    }
    .meta-item { color: #6b7280; font-size: 0.9rem; }
    .descripcion-section,
    .habilidades-section { margin-top: 1rem; }
    .descripcion-section h4,
    .habilidades-section h4 {
      color: #374151;
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
    }
    .descripcion-section p {
      color: #4b5563;
      line-height: 1.7;
      font-size: 0.9rem;
    }
    .habilidades-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .hab-tag {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .propuesta-form h3 { color: #1e1b4b; margin-bottom: 1rem; }
    .success-alert {
      background: #d1fae5;
      border: 1px solid #a7f3d0;
      color: #065f46;
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
      font-weight: 600;
    }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1rem;
    }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group small { color: #9ca3af; font-size: 0.78rem; }
    .form-group input,
    .form-group textarea {
      padding: 0.7rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      font-family: inherit;
      transition: border 0.2s;
    }
    .form-group input:focus,
    .form-group textarea:focus {
      border-color: #059669;
      box-shadow: 0 0 0 3px rgba(5,150,105,0.1);
    }
    .btn-primary {
      padding: 0.75rem;
      background: #059669;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.95rem;
    }
    .btn-full { width: 100%; }
    .btn-primary:hover:not(:disabled) { background: #047857; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class ProyectoDetalleComponent implements OnInit {
  private proyectoService  = inject(ProyectoService);
  private propuestaService = inject(PropuestaService);
  private habilidadService = inject(HabilidadService);
  router = inject(Router);
  private route = inject(ActivatedRoute);

  proyecto              = signal<Proyecto | null>(null);
  habilidadesRequeridas = signal<Habilidad[]>([]);
  loading               = signal(true);
  loadingEnvio          = signal(false);
  error                 = signal('');
  enviada               = signal(false);

  propuesta = { montoOfertado: 0, plazoEntregaDias: 0, cartaPresentacion: '', idProyecto: 0 };

  ngOnInit(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.propuesta.idProyecto = id;
    this.proyectoService.getById(id).subscribe({
      next: r => {
        this.proyecto.set(r.data);
        this.loading.set(false);
        if (r.data.habilidadesRequeridas?.length) {
          this.habilidadService.getTodas().subscribe(rh => {
            const todas = rh.data ?? [];
            this.habilidadesRequeridas.set(
              todas.filter(h => r.data.habilidadesRequeridas!.includes(h.idHabilidad))
            );
          });
        }
      },
      error: () => this.loading.set(false)
    });
  }

  enviarPropuesta(): void {
    if (!this.propuesta.montoOfertado || !this.propuesta.plazoEntregaDias ||
        !this.propuesta.cartaPresentacion) {
      this.error.set('Completa todos los campos');
      return;
    }
    this.loadingEnvio.set(true);
    this.error.set('');
    this.propuestaService.enviar(this.propuesta).subscribe({
      next: () => {
        this.loadingEnvio.set(false);
        this.enviada.set(true);
      },
      error: (err) => {
        this.loadingEnvio.set(false);
        this.error.set(err.error?.message ?? 'Error al enviar la propuesta');
      }
    });
  }
}
