import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fechaFormat',
  standalone: true
})
export class FechaFormatPipe implements PipeTransform {
  transform(value: string | Date, formato: 'corta' | 'larga' | 'hora' = 'corta'): string {
    if (!value) return '';
    const fecha = new Date(value);

    switch (formato) {
      case 'larga':
        return fecha.toLocaleDateString('es-GT', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      case 'hora':
        return fecha.toLocaleString('es-GT', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      default:
        return fecha.toLocaleDateString('es-GT', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
    }
  }
}