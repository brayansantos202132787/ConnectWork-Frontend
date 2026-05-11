import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProyectoService } from '../../../../core/services/proyecto';
import { CategoriaService } from '../../../../core/services/categoria';
import { HabilidadService } from '../../../../core/services/habilidad';
import { Proyecto } from '../../../../core/models/proyecto';
import { Categoria } from '../../../../core/models/categoria';
import { Habilidad } from '../../../../core/models/habilidad';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-explorar-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule,
            CurrencyFormatPipe, FechaFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">🔍 Explorar Proyectos</h1>
    </div>

    <!-- Filtros -->
    <div class="card filtros-card">
      <div class="filtros-grid">
        <div class="form-group">
          <label>Categoría</label>
          <select [(ngModel)]="filtros.categoria" (ngModelChange)="aplicarFiltros()">
            <option [value]="undefined">Todas las categorías</option>
            @for (cat of categorias(); track cat.idCategoria) {
              <option [value]="cat.idCategoria">{{ cat.nombre }}</option>
            }
          </select>
        </div>
        <div class="form-group">
          <label>Presupuesto mínimo (Q)</label>
          <input type="number" [(ngModel)]="filtros.presMin"
            placeholder="0" (ngModelChange)="aplicarFiltros()" />
        </div>
        <div class="form-group">
          <label>Presupuesto máximo (Q)</label>
          <input type="number" [(ngModel)]="filtros.presMax"
            placeholder="Sin límite" (ngModelChange)="aplicarFiltros()" />
        </div>
        <div class="form-group">
          <label>Buscar por título</label>
          <input type="text" [(ngModel)]="busqueda"
            placeholder="Buscar proyecto..."
            (ngModelChange)="filtrarLocal()" />
        </div>
      </div>
      <button class="btn-secondary btn-limpiar" (click)="limpiarFiltros()">
        🔄 Limpiar filtros
      </button>
    </div>

    @if (loading()) {
      <app-loading mensaje="Buscando proyectos..." />
    } @else {
      <p class="resultado-count">
        {{ proyectosFiltrados().length }} proyectos encontrados
      </p>
      <div class="cards-grid">
        @for (p of proyectosFiltrados(); track p.idProyecto) {
          <div class="card proyecto-card">
            <div class="proyecto-top">
              <span class="categoria-tag">{{ p.nombreCategoria }}</span>
              <span class="presupuesto">{{ p.presupuestoMaximo | currencyFormat }}</span>
            </div>
            <h3>{{ p.titulo }}</h3>
            <p class="descripcion">{{ p.descripcion | slice:0:130 }}...</p>
            <div class="proyecto-meta">
              <span>👤 {{ p.nombreCliente }}</span>
              <span>📅 {{ p.fechaLimite | fechaFormat }}</span>
            </div>
            @if (p.habilidadesRequeridas && p.habilidadesRequeridas.length > 0) {
              <div class="habilidades-tags">
                @for (id of p.habilidadesRequeridas.slice(0, 3); track id) {
                  <span class="hab-tag">{{ getNombreHabilidad(id) }}</span>
                }
              </div>
            }
            <a [routerLink]="['/freelancer/explorar', p.idProyecto]"
              class="btn-ver">
              Ver detalles y aplicar →
            </a>
          </div>
        } @empty {
          <div class="card empty-card">
            <p>No se encontraron proyectos con los filtros aplicados</p>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .filtros-card { margin-bottom: 1.5rem; }
    .filtros-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.82rem; font-weight: 600; color: #374151; }
    .form-group input,
    .form-group select {
      padding: 0.6rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
    }
    .btn-limpiar {
      padding: 0.5rem 1.25rem;
      background: white;
      color: #6b7280;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.85rem;
    }
    .resultado-count {
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 1rem;
    }
    .proyecto-card {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .proyecto-card:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    }
    .proyecto-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .categoria-tag {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 0.2rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .presupuesto {
      font-size: 1.1rem;
      font-weight: 700;
      color: #059669;
    }
    h3 { color: #1e1b4b; font-size: 1rem; margin: 0; }
    .descripcion { color: #6b7280; font-size: 0.85rem; line-height: 1.5; }
    .proyecto-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.8rem;
      color: #9ca3af;
    }
    .habilidades-tags {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }
    .hab-tag {
      background: #f3f4f6;
      color: #374151;
      padding: 0.2rem 0.6rem;
      border-radius: 4px;
      font-size: 0.75rem;
    }
    .btn-ver {
      display: block;
      text-align: center;
      padding: 0.6rem;
      background: #059669;
      color: white;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      margin-top: auto;
      transition: background 0.2s;
    }
    .btn-ver:hover { background: #047857; }
    .empty-card { text-align: center; padding: 2rem; color: #6b7280; }
  `]
})
export class ExplorarProyectosComponent implements OnInit {
  private proyectoService  = inject(ProyectoService);
  private categoriaService = inject(CategoriaService);
  private habilidadService = inject(HabilidadService);

  proyectos         = signal<Proyecto[]>([]);
  proyectosFiltrados = signal<Proyecto[]>([]);
  categorias        = signal<Categoria[]>([]);
  habilidades       = signal<Habilidad[]>([]);
  loading           = signal(true);
  busqueda          = '';

  filtros: { categoria?: number; presMin?: number; presMax?: number } = {};

  ngOnInit(): void {
    this.categoriaService.getTodas().subscribe(r => this.categorias.set(r.data ?? []));
    this.habilidadService.getTodas().subscribe(r => this.habilidades.set(r.data ?? []));
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.loading.set(true);
    this.proyectoService.getAbiertos(this.filtros).subscribe({
      next: r => {
        this.proyectos.set(r.data ?? []);
        this.filtrarLocal();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filtrarLocal(): void {
    if (!this.busqueda.trim()) {
      this.proyectosFiltrados.set(this.proyectos());
    } else {
      const b = this.busqueda.toLowerCase();
      this.proyectosFiltrados.set(
        this.proyectos().filter(p =>
          p.titulo.toLowerCase().includes(b) ||
          p.descripcion.toLowerCase().includes(b)
        )
      );
    }
  }

  limpiarFiltros(): void {
    this.filtros = {};
    this.busqueda = '';
    this.aplicarFiltros();
  }

  getNombreHabilidad(id: number): string {
    return this.habilidades().find(h => h.idHabilidad === id)?.nombre ?? '';
  }
}