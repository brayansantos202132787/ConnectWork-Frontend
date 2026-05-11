import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="error-box">
      <span class="icon">⚠️</span>
      <p>{{ mensaje() }}</p>
    </div>
  `,
  styles: [`
    .error-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 1rem 1.25rem;
      color: #dc2626;
      font-size: 0.9rem;
    }
    .icon { font-size: 1.2rem; }
  `]
})
export class ErrorMessageComponent {
  mensaje = input<string>('Ha ocurrido un error');
}