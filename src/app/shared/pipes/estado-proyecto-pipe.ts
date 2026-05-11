import { Pipe, PipeTransform } from '@angular/core';
import { EstadoProyecto } from '../../core/models/proyecto';

@Pipe({
  name: 'estadoProyecto',
  standalone: true
})
export class EstadoProyectoPipe implements PipeTransform {
  transform(estado: EstadoProyecto): string {
    const estados: Record<EstadoProyecto, string> = {
      'ABIERTO':            '🟢 Abierto',
      'EN_REVISION':        '🔵 En Revisión',
      'EN_PROGRESO':        '🟡 En Progreso',
      'ENTREGA_PENDIENTE':  '🟠 Entrega Pendiente',
      'COMPLETADO':         '✅ Completado',
      'CANCELADO':          '🔴 Cancelado'
    };
    return estados[estado] ?? estado;
  }
}