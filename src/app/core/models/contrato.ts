export type EstadoContrato = 'ACTIVO' | 'COMPLETADO' | 'CANCELADO';

export interface Contrato {
  idContrato: number;
  idPropuesta: number;
  fechaInicio: string;
  montoBlockeado: number;
  estado: EstadoContrato;
  motivoCancelacion?: string;
  comisionAplicada?: number;
  tituloProyecto?: string;
  nombreFreelancer?: string;
  nombreCliente?: string;
}