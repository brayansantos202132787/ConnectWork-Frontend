import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SaldoService } from '../../../../core/services/saldo';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';

@Component({
  selector: 'app-saldo-global',
  standalone: true,
  imports: [CommonModule, CurrencyFormatPipe],
  template: `
    <div class="page-header">
      <h1 class="page-title">💰 Saldo Global de la Plataforma</h1>
    </div>

    <div class="card saldo-card">
      <div class="saldo-info">
        <p class="saldo-label">Total acumulado por comisiones</p>
        <p class="saldo-valor">{{ saldo() | currencyFormat }}</p>
        <p class="saldo-sub">Este saldo pertenece a la plataforma ConnectWork</p>
      </div>
    </div>
  `,
  styles: [`
    .saldo-card {
      max-width: 500px;
      text-align: center;
      padding: 3rem;
    }
    .saldo-label {
      color: #6b7280;
      font-size: 0.95rem;
      margin-bottom: 1rem;
    }
    .saldo-valor {
      font-size: 3rem;
      font-weight: 800;
      color: #1e1b4b;
      margin-bottom: 0.5rem;
    }
    .saldo-sub {
      color: #9ca3af;
      font-size: 0.85rem;
    }
  `]
})
export class SaldoGlobalComponent implements OnInit {
  private saldoService = inject(SaldoService);
  saldo = signal(0);

  ngOnInit(): void {
    this.saldoService.getSaldoGlobal().subscribe(r => {
      this.saldo.set(r.data?.saldoGlobal ?? 0);
    });
  }
}