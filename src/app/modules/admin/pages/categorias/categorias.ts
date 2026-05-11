import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from '../../../../core/services/categoria';
import { Categoria } from '../../../../core/models/categoria';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📁 Categorías</h1>
      <button class="btn-primary" (click)="mostrarForm.set(!mostrarForm())">
        {{ mostrarForm() ? 'Cancelar' : '+ Nueva categoría' }}
      </button>
    </div>

    @if (mostrarForm()) {
      <div class="card form-card">
        <h3>{{ editando() ? 'Editar categoría' : 'Nueva categoría' }}</h3>
        <div class="form-row">
          <div class="form-group">
            <label>Nombre</label>
            <input
              type="text"
              [(ngModel)]="nombreForm"
              placeholder="Nombre de la categoría" />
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
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (cat of categorias(); track cat.idCategoria) {
              <tr>
                <td>{{ cat.idCategoria }}</td>
                <td>{{ cat.nombre }}</td>
                <td>
                  <span class="badge"
                    [class.badge-green]="cat.activa"
                    [class.badge-red]="!cat.activa">
                    {{ cat.activa ? 'Activa' : 'Inactiva' }}
                  </span>
                </td>
                <td class="acciones">
                  <button class="btn-edit" (click)="editar(cat)">✏️ Editar</button>
                  <button
                    class="btn-toggle"
                    [class.btn-danger]="cat.activa"
                    [class.btn-success]="!cat.activa"
                    (click)="toggleActiva(cat)">
                    {{ cat.activa ? 'Desactivar' : 'Activar' }}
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
    .form-card {
      margin-bottom: 1.5rem;
    }
    .form-card h3 {
      margin-bottom: 1rem;
      color: #1e1b4b;
    }
    .form-row {
      display: flex;
      gap: 1rem;
      align-items: flex-end;
    }
    .form-group {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
    }
    .form-group input {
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
export class CategoriasComponent implements OnInit {
  private categoriaService = inject(CategoriaService);

  categorias  = signal<Categoria[]>([]);
  loading     = signal(true);
  mostrarForm = signal(false);
  editando    = signal<Categoria | null>(null);
  nombreForm  = '';

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.categoriaService.getTodas().subscribe({
      next: r => { this.categorias.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  editar(cat: Categoria): void {
    this.editando.set(cat);
    this.nombreForm = cat.nombre;
    this.mostrarForm.set(true);
  }

  guardar(): void {
    if (!this.nombreForm.trim()) return;
    const e = this.editando();
    if (e) {
      this.categoriaService.editar(e.idCategoria, { nombre: this.nombreForm }).subscribe({
        next: () => { this.resetForm(); this.cargar(); }
      });
    } else {
      this.categoriaService.crear({ nombre: this.nombreForm }).subscribe({
        next: () => { this.resetForm(); this.cargar(); }
      });
    }
  }

  toggleActiva(cat: Categoria): void {
    this.categoriaService.toggleActiva(cat.idCategoria, !cat.activa).subscribe({
      next: () => this.cargar()
    });
  }

  resetForm(): void {
    this.nombreForm = '';
    this.editando.set(null);
    this.mostrarForm.set(false);
  }
}