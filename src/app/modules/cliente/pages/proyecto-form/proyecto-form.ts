import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProyectoService } from '../../../../core/services/proyecto';
import { CategoriaService } from '../../../../core/services/categoria';
import { HabilidadService } from '../../../../core/services/habilidad';
import { Categoria } from '../../../../core/models/categoria';
import { Habilidad } from '../../../../core/models/habilidad';
import { ProyectoRequest } from '../../../../core/models/proyecto';

@Component({
  selector: 'app-proyecto-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1 class="page-title">
        {{ esEdicion() ? '✏️ Editar proyecto' : '📂 Nuevo proyecto' }}
      </h1>
    </div>

    <div class="card form-container">
      @if (error()) {
        <div class="error-alert">⚠️ {{ error() }}</div>
      }

      <form (ngSubmit)="guardar()">
        <div class="form-group">
          <label>Título del proyecto</label>
          <input
            type="text"
            [(ngModel)]="proyecto.titulo"
            name="titulo"
            placeholder="Ej: Desarrollo de aplicación web"
            required />
        </div>

        <div class="form-group">
          <label>Descripción detallada</label>
          <textarea
            [(ngModel)]="proyecto.descripcion"
            name="descripcion"
            rows="5"
            placeholder="Describe el trabajo que necesitas..."
            required></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Categoría</label>
            <select
              [(ngModel)]="proyecto.idCategoria"
              name="categoria"
              (ngModelChange)="cargarHabilidades($event)"
              required>
              <option [value]="0">Selecciona una categoría</option>
              @for (cat of categorias(); track cat.idCategoria) {
                <option [value]="cat.idCategoria">{{ cat.nombre }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Presupuesto máximo (Q)</label>
            <input
              type="number"
              [(ngModel)]="proyecto.presupuestoMaximo"
              name="presupuesto"
              min="1"
              placeholder="0.00"
              required />
          </div>

          <div class="form-group">
            <label>Fecha límite</label>
            <input
              type="date"
              [(ngModel)]="proyecto.fechaLimite"
              name="fechaLimite"
              [min]="hoy"
              required />
          </div>
        </div>

        <!-- Habilidades -->
        @if (habilidades().length > 0) {
          <div class="form-group">
            <label>Habilidades requeridas</label>
            <div class="habilidades-grid">
              @for (h of habilidades(); track h.idHabilidad) {
                <label class="habilidad-check">
                  <input
                    type="checkbox"
                    [value]="h.idHabilidad"
                    [checked]="proyecto.habilidadesRequeridas.includes(h.idHabilidad)"
                    (change)="toggleHabilidad(h.idHabilidad, $event)" />
                  {{ h.nombre }}
                </label>
              }
            </div>
          </div>
        }

        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="cancelar()">
            Cancelar
          </button>
          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'Guardando...' : esEdicion() ? 'Actualizar' : 'Publicar proyecto' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container { max-width: 700px; }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1rem;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
    }
    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 0.7rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      font-family: inherit;
      transition: border 0.2s;
    }
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 1rem;
    }
    .habilidades-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .habilidad-check {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 20px;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .habilidad-check:hover {
      border-color: #6366f1;
      background: #f5f3ff;
    }
    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }
    .btn-secondary {
      padding: 0.6rem 1.5rem;
      background: white;
      color: #6366f1;
      border: 1px solid #6366f1;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
  `]
})
export class ProyectoFormComponent implements OnInit {
  private proyectoService  = inject(ProyectoService);
  private categoriaService = inject(CategoriaService);
  private habilidadService = inject(HabilidadService);
  private router           = inject(Router);
  private route            = inject(ActivatedRoute);

  proyecto: ProyectoRequest = {
    titulo: '',
    descripcion: '',
    presupuestoMaximo: 0,
    fechaLimite: '',
    idCategoria: 0,
    habilidadesRequeridas: []
  };

  categorias  = signal<Categoria[]>([]);
  habilidades = signal<Habilidad[]>([]);
  loading     = signal(false);
  error       = signal('');
  esEdicion   = signal(false);
  idEdicion   = 0;
  hoy         = new Date().toISOString().split('T')[0];

  ngOnInit(): void {
    this.categoriaService.getTodas().subscribe(r => this.categorias.set(r.data ?? []));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.esEdicion.set(true);
      this.idEdicion = +id;
      this.proyectoService.getById(+id).subscribe(r => {
        const p = r.data;
        this.proyecto = {
          titulo:                p.titulo,
          descripcion:           p.descripcion,
          presupuestoMaximo:     p.presupuestoMaximo,
          fechaLimite:           p.fechaLimite,
          idCategoria:           p.idCategoria,
          habilidadesRequeridas: p.habilidadesRequeridas ?? []
        };
        if (p.idCategoria) this.cargarHabilidades(p.idCategoria);
      });
    }
  }

  cargarHabilidades(idCategoria: number): void {
    if (!idCategoria) return;
    this.habilidadService.getPorCategoria(idCategoria).subscribe(r => {
      this.habilidades.set(r.data ?? []);
    });
  }

  toggleHabilidad(id: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.proyecto.habilidadesRequeridas = [...this.proyecto.habilidadesRequeridas, id];
    } else {
      this.proyecto.habilidadesRequeridas = this.proyecto.habilidadesRequeridas.filter(h => h !== id);
    }
  }

  guardar(): void {
    if (!this.proyecto.titulo || !this.proyecto.descripcion ||
        !this.proyecto.idCategoria || !this.proyecto.fechaLimite) {
      this.error.set('Completa todos los campos obligatorios');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    const accion = this.esEdicion()
      ? this.proyectoService.editar(this.idEdicion, this.proyecto)
      : this.proyectoService.crear(this.proyecto);

    accion.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/cliente/proyectos']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Error al guardar');
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/cliente/proyectos']);
  }
}