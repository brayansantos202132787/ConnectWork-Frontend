import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible()) {
      <div class="overlay">
        <div class="dialog">
          <h3>{{ titulo() }}</h3>
          <p>{{ mensaje() }}</p>
          <div class="actions">
            <button class="btn-cancel" (click)="cancelar.emit()">
              Cancelar
            </button>
            <button class="btn-confirm" (click)="confirmar.emit()">
              Confirmar
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      width: 90%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    h3 {
      margin: 0 0 0.5rem;
      font-size: 1.2rem;
      color: #1e1b4b;
    }
    p {
      color: #6b7280;
      margin: 0 0 1.5rem;
    }
    .actions {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
    .btn-cancel {
      padding: 0.5rem 1.25rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: white;
      cursor: pointer;
      color: #374151;
    }
    .btn-confirm {
      padding: 0.5rem 1.25rem;
      border: none;
      border-radius: 8px;
      background: #6366f1;
      color: white;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-confirm:hover { background: #4f46e5; }
    .btn-cancel:hover { background: #f9fafb; }
  `]
})
export class ConfirmDialogComponent {
  visible = input<boolean>(false);
  titulo  = input<string>('¿Estás seguro?');
  mensaje = input<string>('Esta acción no se puede deshacer.');
  confirmar = output<void>();
  cancelar  = output<void>();
}