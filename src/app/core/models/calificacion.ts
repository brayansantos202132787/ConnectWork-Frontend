export interface Calificacion {
  idCalificacion: number;
  idContrato: number;
  estrellas: number;
  comentario?: string;
  fecha: string;
  nombreCliente?: string;
  tituloProyecto?: string;
}

export interface CalificacionRequest {
  idContrato: number;
  estrellas: number;
  comentario?: string;
}