import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SolicitudService } from '../../../../core/services/solicitud';
import { SolicitudHabilidad, SolicitudCategoria } from '../../../../core/models/solicitud';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, FechaFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📋 Solicitudes Pendientes</h1>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab" [class.active]="tabActivo() === 'habilidades'"
        (click)="tabActivo.set('habilidades')">
        🛠️ Habilidades ({{ solicitudesHabilidad().length }})
      </button>
      <button class="tab" [class.active]="tabActivo() === 'categorias'"
        (click)="tabActivo.set('categorias')">
        📁 Categorías ({{ solicitudesCategoria().length }})
      </button>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {

      @if (tabActivo() === 'habilidades') {
        <div class="cards-grid">
          @for (s of solicitudesHabilidad(); track s.idSolicitud) {
            <div class="card solicitud-card">
              <div class="sol-header">
                <strong>{{ s.nombre }}</strong>
                <span class="badge"
                  [class.badge-yellow]="s.estado === 'PENDIENTE'"
                  [class.badge-green]="s.estado === 'ACEPTADA'"
                  [class.badge-red]="s.estado === 'RECHAZADA'">
                  {{ s.estado }}
                </span>
              </div>
              <p class="sol-desc">{{ s.descripcion }}</p>
              <p class="sol-meta">
                👤 {{ s.nombreFreelancer }} •
                📅 {{ s.fecha | fechaFormat }}
              </p>
              @if (s.estado === 'PENDIENTE') {
                <div class="sol-actions">
                  <button class="btn-success-sm" (click)="resolverHabilidad(s.idSolicitud, 'ACEPTADA')">
                    ✅ Aceptar
                  </button>
                  <button class="btn-danger-sm" (click)="resolverHabilidad(s.idSolicitud, 'RECHAZADA')">
                    ❌ Rechazar
                  </button>
                </div>
              }
            </div>
          } @empty {
            <p class="empty">No hay solicitudes de habilidades</p>
          }
        </div>
      }

      @if (tabActivo() === 'categorias') {
        <div class="cards-grid">
          @for (s of solicitudesCategoria(); track s.idSolicitud) {
            <div class="card solicitud-card">
              <div class="sol-header">
                <strong>{{ s.nombre }}</strong>
                <span class="badge"
                  [class.badge-yellow]="s.estado === 'PENDIENTE'"
                  [class.badge-green]="s.estado === 'ACEPTADA'"
                  [class.badge-red]="s.estado === 'RECHAZADA'">
                  {{ s.estado }}
                </span>
              </div>
              <p class="sol-desc">{{ s.descripcion }}</p>
              <p class="sol-meta">
                👤 {{ s.nombreCliente }} •
                📅 {{ s.fecha | fechaFormat }}
              </p>
              @if (s.estado === 'PENDIENTE') {
                <div class="sol-actions">
                  <button class="btn-success-sm" (click)="resolverCategoria(s.idSolicitud, 'ACEPTADA')">
                    ✅ Aceptar
                  </button>
                  <button class="btn-danger-sm" (click)="resolverCategoria(s.idSolicitud, 'RECHAZADA')">
                    ❌ Rechazar
                  </button>
                </div>
              }
            </div>
          } @empty {
            <p class="empty">No hay solicitudes de categorías</p>
          }
        </div>
      }
    }
  `,
  styles: [`
    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .tab {
      padding: 0.6rem 1.5rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: white;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s;
    }
    .tab.active {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }
    .solicitud-card { display: flex; flex-direction: column; gap: 0.5rem; }
    .sol-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .sol-header strong { color: #1e1b4b; }
    .sol-desc { color: #6b7280; font-size: 0.85rem; }
    .sol-meta { color: #9ca3af; font-size: 0.8rem; }
    .sol-actions { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
    .btn-success-sm {
      padding: 0.35rem 0.9rem;
      background: #d1fae5;
      color: #059669;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-danger-sm {
      padding: 0.35rem 0.9rem;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .empty { color: #9ca3af; font-size: 0.9rem; }
  `]
})
export class SolicitudesComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  solicitudesHabilidad = signal<SolicitudHabilidad[]>([]);
  solicitudesCategoria = signal<SolicitudCategoria[]>([]);
  loading   = signal(true);
  tabActivo = signal('habilidades');

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.solicitudService.getSolicitudesHabilidad().subscribe(r => {
      this.solicitudesHabilidad.set(r.data ?? []);
    });
    this.solicitudService.getSolicitudesCategoria().subscribe(r => {
      this.solicitudesCategoria.set(r.data ?? []);
      this.loading.set(false);
    });
  }

  resolverHabilidad(id: number, decision: 'ACEPTADA' | 'RECHAZADA'): void {
    this.solicitudService.resolverHabilidad(id, decision).subscribe({
      next: () => this.cargar()
    });
  }

  resolverCategoria(id: number, decision: 'ACEPTADA' | 'RECHAZADA'): void {
    this.solicitudService.resolverCategoria(id, decision).subscribe({
      next: () => this.cargar()
    });
  }
}