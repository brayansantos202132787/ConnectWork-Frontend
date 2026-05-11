export interface PerfilFreelancer {
  idUsuario: number;
  biografia: string;
  nivelExperiencia: 'Junior' | 'Semi-Senior' | 'Senior';
  tarifaHora: number;
  habilidades: number[];
}

export interface PerfilCliente {
  idUsuario: number;
  descripcionEmpresa: string;
  sector: string;
  sitioWeb?: string;
}