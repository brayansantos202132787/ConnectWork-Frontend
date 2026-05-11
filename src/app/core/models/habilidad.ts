export interface Habilidad {
  idHabilidad: number;
  nombre: string;
  idCategoria: number;
  nombreCategoria?: string;
  activa: boolean;
}

export interface HabilidadRequest {
  nombre: string;
  idCategoria: number;
}