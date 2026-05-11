import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SaldoService } from '../../../../core/services/saldo';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { FechaFormatPipe } from '../../../../shared/pipes/fecha-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-saldo',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyFormatPipe, FechaFormatPipe, LoadingComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">💳 Mi Saldo</h1>
    </div>

    <div class="grid">
      <!-- Saldo actual -->
      <div class="card saldo-card">
        <h3>Saldo actual</h3>
        <div class="saldo-info">
          <div class="saldo-item disponible">
            <span class="saldo-label">Disponible</span>
            <span class="saldo-valor">{{ saldo()?.saldoDisponible | currencyFormat }}</span>
          </div>
          <div class="saldo-item bloqueado">
            <span class="saldo-label">Bloqueado en contratos</span>
            <span class="saldo-valor">{{ saldo()?.saldoBloqueado | currencyFormat }}</span>
          </div>
        </div>

        <div class="recarga-form">
          <h4>Recargar saldo</h4>
          <div class="montos-rapidos">
            @for (m of montosRapidos; track m) {
              <button class="monto-btn"
                [class.selected]="monto === m"
                (click)="monto = m">
                Q {{ m }}
              </button>
            }
          </div>
          <div class="form-group">
            <label>O ingresa un monto</label>
            <input
              type="number"
              [(ngModel)]="monto"
              placeholder="0.00"
              min="1" />
          </div>

          @if (error()) {
            <p class="error-text">{{ error() }}</p>
          }
          @if (exito()) {
            <p class="success-text">✅ {{ exito() }}</p>
          }

          <button class="btn-primary btn-full" (click)="recargar()" [disabled]="loading()">
            {{ loading() ? 'Procesando...' : '💳 Recargar saldo' }}
          </button>
        </div>
      </div>

      <!-- Historial de recargas -->
      <div class="card">
        <h3>Historial de recargas</h3>
        <table class="tabla">
          <thead>
            <tr>
              <th>Monto</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            @for (r of recargas(); track r.idRecarga) {
              <tr>
                <td class="monto-cell">{{ r.monto | currencyFormat }}</td>
                <td>{{ r.fechaRecarga | fechaFormat:'hora' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="2" class="empty">Sin recargas realizadas</td>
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
      grid-template-columns: 380px 1fr;
      gap: 1.5rem;
    }
    h3 { color: #1e1b4b; margin-bottom: 1rem; }
    h4 { color: #374151; margin-bottom: 0.75rem; font-size: 0.95rem; }
    .saldo-info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .saldo-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-radius: 10px;
    }
    .disponible { background: #d1fae5; }
    .bloqueado  { background: #fef3c7; }
    .saldo-label { font-size: 0.85rem; color: #374151; font-weight: 600; }
    .saldo-valor { font-size: 1.2rem; font-weight: 700; color: #1e1b4b; }
    .recarga-form { border-top: 1px solid #f3f4f6; padding-top: 1.25rem; }
    .montos-rapidos {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .monto-btn {
      padding: 0.4rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 20px;
      background: white;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .monto-btn.selected {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem; }
    .form-group label { font-size: 0.85rem; font-weight: 600; color: #374151; }
    .form-group input {
      padding: 0.7rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
    }
    .error-text   { color: #dc2626; font-size: 0.85rem; margin-bottom: 0.75rem; }
    .success-text { color: #059669; font-size: 0.85rem; margin-bottom: 0.75rem; }
    .monto-cell { font-weight: 600; color: #059669; }
    .empty { text-align: center; color: #9ca3af; padding: 1rem; }
  `]
})
export class SaldoComponent implements OnInit {
  private saldoService = inject(SaldoService);

  saldo    = signal<any>(null);
  recargas = signal<any[]>([]);
  loading  = signal(false);
  error    = signal('');
  exito    = signal('');
  monto    = 0;

  montosRapidos = [100, 250, 500, 1000];

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.saldoService.getMiSaldo().subscribe(r => this.saldo.set(r.data));
    this.saldoService.getHistorialRecargas().subscribe(r => this.recargas.set(r.data ?? []));
  }

  recargar(): void {
    this.error.set('');
    this.exito.set('');
    if (!this.monto || this.monto <= 0) {
      this.error.set('Ingresa un monto válido');
      return;
    }
    this.loading.set(true);
    this.saldoService.recargar(this.monto).subscribe({
      next: () => {
        this.loading.set(false);
        this.exito.set(`Recarga de Q ${this.monto} realizada exitosamente`);
        this.monto = 0;
        this.cargar();
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Error al recargar');
      }
    });
  }
}