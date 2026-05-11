import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProyectoService } from '../../../../core/services/proyecto';
import { Proyecto } from '../../../../core/models/proyecto';
import { EstadoProyectoPipe } from '../../../../shared/pipes/estado-proyecto-pipe';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-proyectos',
  standalone: true,
  imports: [CommonModule, RouterModule, EstadoProyectoPipe,
            CurrencyFormatPipe, FechaFormatPipe,
            LoadingComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📂 Mis Proyectos</h1>
      <a routerLink="/cliente/proyectos/nuevo" class="btn-primary">
        + Nuevo proyecto
      </a>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="cards-grid">
        @for (p of proyectos(); track p.idProyecto) {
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

            <p class="proyecto-desc">{{ p.descripcion | slice:0:120 }}...</p>

            <div class="proyecto-meta">
              <span>💰 {{ p.presupuestoMaximo | currencyFormat }}</span>
              <span>📅 {{ p.fechaLimite | fechaFormat }}</span>
            </div>

            <div class="proyecto-actions">
              <a [routerLink]="['/cliente/proyectos', p.idProyecto]"
                class="btn-ver">Ver detalles</a>

              @if (p.estado === 'ABIERTO') {
                <a [routerLink]="['/cliente/proyectos', p.idProyecto, 'editar']"
                  class="btn-edit">✏️ Editar</a>
                <button class="btn-delete"
                  (click)="confirmarCancelar(p)">🗑️ Cancelar</button>
              }

              @if (p.estado === 'ABIERTO') {
                <a [routerLink]="['/cliente/propuestas', p.idProyecto]"
                  class="btn-propuestas">📋 Ver propuestas</a>
              }
            </div>
          </div>
        } @empty {
          <div class="card empty-card">
            <p>No tienes proyectos publicados</p>
            <a routerLink="/cliente/proyectos/nuevo" class="btn-primary">
              Publicar mi primer proyecto
            </a>
          </div>
        }
      </div>
    }

    <app-confirm-dialog
      [visible]="showDialog()"
      titulo="Cancelar proyecto"
      mensaje="¿Estás seguro de que deseas cancelar este proyecto?"
      (confirmar)="cancelarProyecto()"
      (cancelar)="showDialog.set(false)" />
  `,
  styles: [`
    .proyecto-card { display: flex; flex-direction: column; gap: 0.75rem; }
    .proyecto-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .proyecto-header h3 { color: #1e1b4b; font-size: 1rem; margin: 0; }
    .proyecto-desc { color: #6b7280; font-size: 0.85rem; line-height: 1.5; }
    .proyecto-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.82rem;
      color: #6b7280;
    }
    .proyecto-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: auto;
    }
    .btn-ver {
      padding: 0.35rem 0.9rem;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-edit {
      padding: 0.35rem 0.9rem;
      background: #fef3c7;
      color: #92400e;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-delete {
      padding: 0.35rem 0.9rem;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-propuestas {
      padding: 0.35rem 0.9rem;
      background: #d1fae5;
      color: #059669;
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
export class ProyectosComponent implements OnInit {
  private proyectoService = inject(ProyectoService);

  proyectos          = signal<Proyecto[]>([]);
  loading            = signal(true);
  showDialog         = signal(false);
  proyectoSeleccionado = signal<Proyecto | null>(null);

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.proyectoService.getMisProyectos().subscribe({
      next: r => { this.proyectos.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  confirmarCancelar(p: Proyecto): void {
    this.proyectoSeleccionado.set(p);
    this.showDialog.set(true);
  }

  cancelarProyecto(): void {
    const p = this.proyectoSeleccionado();
    if (!p) return;
    this.showDialog.set(false);
    this.proyectoService.cancelar(p.idProyecto).subscribe({
      next: () => this.cargar()
    });
  }
}