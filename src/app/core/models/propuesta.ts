export type EstadoPropuesta = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';

export interface Propuesta {
  idPropuesta: number;
  idProyecto: number;
  idFreelancer: number;
  montoOfertado: number;
  plazoEntregaDias: number;
  cartaPresentacion: string;
  estado: EstadoPropuesta;
  nombreFreelancer?: string;
  calificacionPromedio?: number;
  tituloProyecto?: string;
}

export interface PropuestaRequest {
  idProyecto: number;
  montoOfertado: number;
  plazoEntregaDias: number;
  cartaPresentacion: string;
}