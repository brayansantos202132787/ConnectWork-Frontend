export type EstadoEntrega = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface Entrega {
  idEntrega: number;
  idContrato: number;
  descripcion: string;
  urlArchivo?: string;
  fechaEntrega: string;
  estado: EstadoEntrega;
  motivoRechazo?: string;
}

export interface EntregaRequest {
  idContrato: number;
  descripcion: string;
  urlArchivo?: string;
}