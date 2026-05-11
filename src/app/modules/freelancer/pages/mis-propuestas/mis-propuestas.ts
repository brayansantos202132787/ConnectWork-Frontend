import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PropuestaService } from '../../../../core/services/propuesta';
import { Propuesta } from '../../../../core/models/propuesta';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format-pipe';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-mis-propuestas',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyFormatPipe,
            LoadingComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">📝 Mis Propuestas</h1>
    </div>

    @if (loading()) {
      <app-loading />
    } @else {
      <div class="propuestas-lista">
        @for (p of propuestas(); track p.idPropuesta) {
          <div class="card propuesta-card"
            [class.aceptada]="p.estado === 'ACEPTADA'"
            [class.rechazada]="p.estado === 'RECHAZADA'">

            <div class="propuesta-header">
              <div>
                <h3>{{ p.tituloProyecto }}</h3>
                <p class="monto">{{ p.montoOfertado | currencyFormat }} • {{ p.plazoEntregaDias }} días</p>
              </div>
              <span class="badge"
                [class.badge-yellow]="p.estado === 'PENDIENTE'"
                [class.badge-green]="p.estado === 'ACEPTADA'"
                [class.badge-red]="p.estado === 'RECHAZADA'">
                {{ p.estado }}
              </span>
            </div>

            <p class="carta">{{ p.cartaPresentacion | slice:0:150 }}...</p>

            @if (p.estado === 'PENDIENTE') {
              <button class="btn-retirar"
                (click)="confirmarRetirar(p)">
                🗑️ Retirar propuesta
              </button>
            }

            @if (p.estado === 'ACEPTADA') {
              <a [routerLink]="['/freelancer/contratos']"
                class="btn-contrato">
                📄 Ver contrato activo →
              </a>
            }
          </div>
        } @empty {
          <div class="card empty-card">
            <p>No has enviado propuestas aún</p>
            <a routerLink="/freelancer/explorar" class="btn-primary">
              Explorar proyectos
            </a>
          </div>
        }
      </div>
    }

    <app-confirm-dialog
      [visible]="showDialog()"
      titulo="Retirar propuesta"
      mensaje="¿Estás seguro de que deseas retirar esta propuesta?"
      (confirmar)="retirarPropuesta()"
      (cancelar)="showDialog.set(false)" />
  `,
  styles: [`
    .propuestas-lista { display: flex; flex-direction: column; gap: 1rem; }
    .propuesta-card { border-left: 4px solid #e5e7eb; }
    .propuesta-card.aceptada { border-left-color: #10b981; }
    .propuesta-card.rechazada { border-left-color: #ef4444; opacity: 0.7; }
    .propuesta-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.5rem;
    }
    .propuesta-header h3 { color: #1e1b4b; margin: 0 0 0.25rem; }
    .monto { color: #059669; font-weight: 600; font-size: 0.9rem; margin: 0; }
    .carta { color: #6b7280; font-size: 0.85rem; line-height: 1.5; margin-bottom: 0.75rem; }
    .btn-retirar {
      padding: 0.4rem 1rem;
      background: #fee2e2;
      color: #dc2626;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.82rem;
      font-weight: 600;
    }
    .btn-contrato {
      display: inline-block;
      padding: 0.4rem 1rem;
      background: #d1fae5;
      color: #059669;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.82rem;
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
export class MisPropuestasComponent implements OnInit {
  private propuestaService = inject(PropuestaService);

  propuestas           = signal<Propuesta[]>([]);
  loading              = signal(true);
  showDialog           = signal(false);
  propuestaSeleccionada = signal<Propuesta | null>(null);

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.propuestaService.getMisPropuestas().subscribe({
      next: r => { this.propuestas.set(r.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  confirmarRetirar(p: Propuesta): void {
    this.propuestaSeleccionada.set(p);
    this.showDialog.set(true);
  }

  retirarPropuesta(): void {
    const p = this.propuestaSeleccionada();
    if (!p) return;
    this.showDialog.set(false);
    this.propuestaService.retirar(p.idPropuesta).subscribe({
      next: () => this.cargar()
    });
  }
}