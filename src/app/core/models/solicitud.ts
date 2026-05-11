export type EstadoSolicitud = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';

export interface SolicitudHabilidad {
  idSolicitud: number;
  idFreelancer: number;
  nombre: string;
  descripcion?: string;
  estado: EstadoSolicitud;
  fecha: string;
  nombreFreelancer?: string;
}

export interface SolicitudCategoria {
  idSolicitud: number;
  idCliente: number;
  nombre: string;
  descripcion?: string;
  estado: EstadoSolicitud;
  fecha: string;
  nombreCliente?: string;
}

export interface SolicitudRequest {
  nombre: string;
  descripcion?: string;
}