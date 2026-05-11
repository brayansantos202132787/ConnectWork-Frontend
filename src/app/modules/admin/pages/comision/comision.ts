import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../../../core/services/reporte';
import { HttpClient } from '@angular/common/http';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';

@Component({
  selector: 'app-comision',
  standalone: true,
  imports: [CommonModule, FormsModule, FechaFormatPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">💹 Comisión de la Plataforma</h1>
    </div>

    <div class="grid">
      <!-- Comisión actual -->
      <div class="card">
        <h3>Comisión actual</h3>
        <div class="comision-actual">
          <span class="porcentaje">{{ comisionActual() }}%</span>
          <p>Por cada contrato completado</p>
        </div>

        <div class="form-group" style="margin-top: 1.5rem">
          <label>Nuevo porcentaje (%)</label>
          <input
            type="number"
            [(ngModel)]="nuevoPorcentaje"
            min="1"
            max="50"
            placeholder="Ej: 15" />
        </div>

        @if (error()) {
          <p class="error-text">{{ error() }}</p>
        }
        @if (exito()) {
          <p class="success-text">{{ exito() }}</p>
        }

        <button class="btn-primary" (click)="cambiar()">
          Actualizar comisión
        </button>
      </div>

      <!-- Historial -->
      <div class="card">
        <h3>Historial de comisiones</h3>
        <table class="tabla">
          <thead>
            <tr>
              <th>Porcentaje</th>
              <th>Inicio</th>
              <th>Fin</th>
            </tr>
          </thead>
          <tbody>
            @for (c of historial(); track c.idComision) {
              <tr>
                <td><strong>{{ c.porcentaje }}%</strong></td>
                <td>{{ c.fechaInicio | fechaFormat:'hora' }}</td>
                <td>
                  @if (c.fechaFin) {
                    {{ c.fechaFin | fechaFormat:'hora' }}
                  } @else {
                    <span class="badge badge-green">Activa</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .grid {
      display: grid;
      grid-template-columns: 350px 1fr;
      gap: 1.5rem;
    }
    h3 { color: #1e1b4b; margin-bottom: 1rem; }
    .comision-actual {
      text-align: center;
      padding: 1.5rem;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      border-radius: 12px;
      color: white;
    }
    .porcentaje {
      font-size: 3rem;
      font-weight: 800;
      display: block;
    }
    .comision-actual p { color: #c7d2fe; font-size: 0.9rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group input {
      padding: 0.6rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
    }
    .error-text   { color: #dc2626; font-size: 0.85rem; margin: 0.5rem 0; }
    .success-text { color: #059669; font-size: 0.85rem; margin: 0.5rem 0; }
  `]
})
export class ComisionComponent implements OnInit {
  private http           = inject(HttpClient);
  private reporteService = inject(ReporteService);

  private readonly API = 'http://localhost:8080/connectwork/api';

  comisionActual  = signal(0);
  historial       = signal<any[]>([]);
  nuevoPorcentaje = 0;
  error  = signal('');
  exito  = signal('');

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.reporteService.historialComisiones().subscribe(r => {
      const lista = r.data ?? [];
      this.historial.set(lista);
      const activa = lista.find((c: any) => !c.fechaFin);
      if (activa) this.comisionActual.set(activa.porcentaje);
    });
  }

  cambiar(): void {
    this.error.set('');
    this.exito.set('');
    if (!this.nuevoPorcentaje || this.nuevoPorcentaje <= 0) {
      this.error.set('Ingresa un porcentaje válido');
      return;
    }
    this.http.post(`${this.API}/comision`, { porcentaje: this.nuevoPorcentaje }).subscribe({
      next: () => {
        this.exito.set('Comisión actualizada correctamente');
        this.nuevoPorcentaje = 0;
        this.cargar();
      },
      error: (err) => this.error.set(err.error?.message ?? 'Error al actualizar')
    });
  }
}