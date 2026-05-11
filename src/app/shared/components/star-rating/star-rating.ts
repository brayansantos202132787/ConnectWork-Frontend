import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stars">
      @for (star of stars; track star) {
        <span
          class="star"
          [class.filled]="star <= (hover() || valor())"
          (mouseenter)="hover.set(star)"
          (mouseleave)="hover.set(0)"
          (click)="seleccionar(star)">
          ★
        </span>
      }
      @if (mostrarValor()) {
        <span class="valor">{{ valor() }}/5</span>
      }
    </div>
  `,
  styles: [`
    .stars {
      display: flex;
      align-items: center;
      gap: 0.2rem;
    }
    .star {
      font-size: 1.8rem;
      color: #d1d5db;
      cursor: pointer;
      transition: color 0.15s;
      user-select: none;
    }
    .star.filled { color: #f59e0b; }
    .valor {
      margin-left: 0.5rem;
      font-size: 0.9rem;
      color: #6b7280;
    }
  `]
})
export class StarRatingComponent {
  valor       = input<number>(0);
  mostrarValor = input<boolean>(true);
  soloLectura  = input<boolean>(false);
  valorChange  = output<number>();

  hover  = signal<number>(0);
  stars  = [1, 2, 3, 4, 5];

  seleccionar(star: number): void {
    if (!this.soloLectura()) {
      this.valorChange.emit(star);
    }
  }
}