export interface Categoria {
  idCategoria: number;
  nombre: string;
  activa: boolean;
}

export interface CategoriaRequest {
  nombre: string;
}