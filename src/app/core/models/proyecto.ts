export type EstadoProyecto =
  | 'ABIERTO'
  | 'EN_REVISION'
  | 'EN_PROGRESO'
  | 'ENTREGA_PENDIENTE'
  | 'COMPLETADO'
  | 'CANCELADO';

export interface Proyecto {
  idProyecto: number;
  idCliente: number;
  titulo: string;
  descripcion: string;
  presupuestoMaximo: number;
  fechaLimite: string;
  estado: EstadoProyecto;
  idCategoria: number;
  nombreCategoria?: string;
  nombreCliente?: string;
  habilidadesRequeridas?: number[];
}

export interface ProyectoRequest {
  titulo: string;
  descripcion: string;
  presupuestoMaximo: number;
  fechaLimite: string;
  idCategoria: number;
  habilidadesRequeridas: number[];
}