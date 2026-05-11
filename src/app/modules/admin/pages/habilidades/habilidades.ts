import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabilidadService } from '../../../../core/services/habilidad';
import { CategoriaService } from '../../../../core/services/categoria';
import { Habilidad } from '../../../../core/models/habilidad';
import { Categoria } from '../../../../core/models/categoria';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-habilidades',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">🛠️ Habilidades</h1>
      <button class="btn-primary" (click)="mostrarForm.set(!mostrarForm())">
        {{ mostrarForm() ? 'Cancelar' : '+ Nueva habilidad' }}
      </button>
    </div>

    @if (mostrarForm()) {
      <div class="card form-card">
        <h3>{{ editando() ? 'Editar habilidad' : 'Nueva habilidad' }}</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Nombre</label>
            <input type="text" [(ngModel)]="nombreForm" placeholder="Nombre de la habilidad" />
          </div>
          <div class="form-group">
            <label>Categoría</label>
            <select [(ngModel)]="categoriaForm">
              <option value="0">Selecciona una categoría</option>
              @for (cat of categorias(); track cat.idCategoria) {
                <option [value]="cat.idCategoria">{{ cat.nombre }}</option>
              }
            </select>
          </div>
          <button class="btn-primary" (click)="guardar()">
            {{ editando() ? 'Actualizar' : 'Crear' }}
          </button>
        </div>
      </div>
    }

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="card">
        <table class="tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (h of habilidades(); track h.idHabilidad) {
              <tr>
                <td>{{ h.idHabilidad }}</td>
                <td>{{ h.nombre }}</td>
                <td>{{ h.nombreCategoria }}</td>
                <td>
                  <span class="badge"
                    [class.badge-green]="h.activa"
                    [class.badge-red]="!h.activa">
                    {{ h.activa ? 'Activa' : 'Inactiva' }}
                  </span>
                </td>
                <td class="acciones">
                  <button class="btn-edit" (click)="editar(h)">✏️ Editar</button>
                  <button
                    class="btn-toggle"
                    [class.btn-danger]="h.activa"
                    [class.btn-success]="!h.activa"
                    (click)="toggleActiva(h)">
                    {{ h.activa ? 'Desactivar' : 'Activar' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .form-card { margin-bottom: 1.5rem; }
    .form-card h3 { margin-bottom: 1rem; color: #1e1b4b; }
    .form-row { display: flex; gap: 1rem; align-items: flex-end; }
    .form-group { flex: 1; display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group input,
    .form-group select {
      padding: 0.6rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
    }
    .acciones { display: flex; gap: 0.5rem; }
    .btn-edit {
      padding: 0.35rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      background: white;
      cursor: pointer;
      font-size: 0.8rem;
    }
    .btn-toggle {
      padding: 0.35rem 0.75rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-danger  { background: #fee2e2; color: #dc2626; }
    .btn-success { background: #d1fae5; color: #059669; }
  `]
})
export class HabilidadesComponent implements OnInit {
  private habilidadService = inject(HabilidadService);
  private categoriaService = inject(CategoriaService);

  habilidades = signal<Habilidad[]>([]);
  categorias  = signal<Categoria[]>([]);
  loading     = signal(true);
  mostrarForm = signal(false);
  editando    = signal<Habilidad | null>(null);
  nombreForm   = '';
  categoriaForm = 0;

  ngOnInit(): void {
    this.cargar();
    this.categoriaService.getTodas().subscribe(r => this.categorias.set(r.data ?? []));
  }

  cargar(): void {
    this.loading.set(true);
    this.habilidadService.getTodas().subscribe({
      next: r => { this.habilidades.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  editar(h: Habilidad): void {
    this.editando.set(h);
    this.nombreForm   = h.nombre;
    this.categoriaForm = h.idCategoria;
    this.mostrarForm.set(true);
  }

  guardar(): void {
    if (!this.nombreForm.trim() || !this.categoriaForm) return;
    const payload = { nombre: this.nombreForm, idCategoria: this.categoriaForm };
    const e = this.editando();
    if (e) {
      this.habilidadService.editar(e.idHabilidad, payload).subscribe({
        next: () => { this.resetForm(); this.cargar(); }
      });
    } else {
      this.habilidadService.crear(payload).subscribe({
        next: () => { this.resetForm(); this.cargar(); }
      });
    }
  }

  toggleActiva(h: Habilidad): void {
    this.habilidadService.toggleActiva(h.idHabilidad, !h.activa).subscribe({
      next: () => this.cargar()
    });
  }

  resetForm(): void {
    this.nombreForm    = '';
    this.categoriaForm = 0;
    this.editando.set(null);
    this.mostrarForm.set(false);
  }
}