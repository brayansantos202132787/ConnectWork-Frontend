export interface ReporteTopFreelancer {
  nombreCompleto: string;
  contratosCompletados: number;
  totalGenerado: number;
  comisionPlataforma: number;
}

export interface ReporteTopCategoria {
  categoria: string;
  totalContratos: number;
  totalComisiones: number;
}

export interface ReporteIngresos {
  contratosCompletados: number;
  totalComisiones: number;
}

export interface ReporteProyectoCliente {
  titulo: string;
  estado: string;
  presupuestoMaximo: number;
  montoOfertado: number;
  freelancer: string;
}

export interface ReporteGastoCategoria {
  categoria: string;
  contratos: number;
  totalGastado: number;
}

export interface ReporteContratoFreelancer {
  proyecto: string;
  cliente: string;
  montoRecibido: number;
  calificacion: number;
}

export interface FiltroFecha {
  desde: string;
  hasta: string;
}