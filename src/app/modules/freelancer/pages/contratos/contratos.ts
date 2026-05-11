import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ContratoService } from '../../../../core/services/contrato';
import { Contrato } from '../../../../core/models/contrato';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-contratos',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyFormatPipe, FechaFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📄 Mis Contratos</h1>
    </div>

    <!-- Filtro -->
    <div class="filtros">
      @for (f of filtros; track f.value) {
        <button class="filtro-btn"
          [class.active]="filtroActivo() === f.value"
          (click)="filtrar(f.value)">
          {{ f.label }}
        </button>
      }
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="cards-grid">
        @for (ct of contratosFiltrados(); track ct.idContrato) {
          <div class="card contrato-card"
            [class.activo]="ct.estado === 'ACTIVO'"
            [class.completado]="ct.estado === 'COMPLETADO'"
            [class.cancelado]="ct.estado === 'CANCELADO'">

            <div class="contrato-header">
              <h3>{{ ct.tituloProyecto }}</h3>
              <span class="badge"
                [class.badge-yellow]="ct.estado === 'ACTIVO'"
                [class.badge-green]="ct.estado === 'COMPLETADO'"
                [class.badge-red]="ct.estado === 'CANCELADO'">
                {{ ct.estado }}
              </span>
            </div>

            <div class="contrato-meta">
              <span>👤 {{ ct.nombreCliente }}</span>
              <span>💰 {{ ct.montoBlockeado | currencyFormat }}</span>
              <span>📅 {{ ct.fechaInicio | fechaFormat }}</span>
            </div>

            @if (ct.estado === 'ACTIVO') {
              <a [routerLink]="['/freelancer/contratos', ct.idContrato]"
                class="btn-ver">
                📦 Ver detalles y subir entrega →
              </a>
            }
          </div>
        } @empty {
          <div class="card empty-card">
            <p>No tienes contratos en este estado</p>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .filtros { display: flex; gap: 0.5rem; margin-bottom: 1.25rem; }
    .filtro-btn {
      padding: 0.5rem 1.25rem;
      border: 1px solid #d1d5db;
      border-radius: 20px;
      background: white;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .filtro-btn.active {
      background: #059669;
      color: white;
      border-color: #059669;
    }
    .contrato-card { border-left: 4px solid #e5e7eb; }
    .contrato-card.activo     { border-left-color: #f59e0b; }
    .contrato-card.completado { border-left-color: #10b981; }
    .contrato-card.cancelado  { border-left-color: #ef4444; }
    .contrato-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }
    .contrato-header h3 { color: #1e1b4b; margin: 0; font-size: 1rem; }
    .contrato-meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      font-size: 0.82rem;
      color: #6b7280;
      margin-bottom: 0.75rem;
    }
    .btn-ver {
      display: block;
      padding: 0.5rem 1rem;
      background: #d1fae5;
      color: #059669;
      border-radius: 8px;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 600;
      text-align: center;
    }
    .empty-card { text-align: center; padding: 2rem; color: #6b7280; }
  `]
})
export class ContratosComponent implements OnInit {
  private contratoService = inject(ContratoService);

  contratos          = signal<Contrato[]>([]);
  contratosFiltrados = signal<Contrato[]>([]);
  loading            = signal(true);
  filtroActivo       = signal('TODOS');

  filtros = [
    { label: 'Todos',      value: 'TODOS' },
    { label: 'Activos',    value: 'ACTIVO' },
    { label: 'Completados', value: 'COMPLETADO' },
    { label: 'Cancelados', value: 'CANCELADO' }
  ];

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.contratoService.getMisContratos().subscribe({
      next: r => {
        this.contratos.set(r.data ?? []);
        this.filtrar(this.filtroActivo());
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filtrar(estado: string): void {
    this.filtroActivo.set(estado);
    if (estado === 'TODOS') {
      this.contratosFiltrados.set(this.contratos());
    } else {
      this.contratosFiltrados.set(
        this.contratos().filter(c => c.estado === estado)
      );
    }
  }
}