export interface Saldo {
  idUsuario: number;
  saldoDisponible: number;
  saldoBloqueado: number;
}

export interface RecargaSaldo {
  idRecarga: number;
  idUsuario: number;
  monto: number;
  fechaRecarga: string;
}