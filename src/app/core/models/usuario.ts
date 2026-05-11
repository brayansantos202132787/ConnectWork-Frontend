export interface Usuario {
  idUsuario: number;
  nombreCompleto: string;
  nombreUsuario: string;
  correo: string;
  telefono?: string;
  cui?: string;
  fechaNacimiento?: string;
  tipoUsuario: 'CLIENTE' | 'FREELANCER' | 'ADMINISTRADOR';
  estadoCuenta: boolean;
}

export interface LoginRequest {
  nombreUsuario: string;
  password: string;
}

export interface RegisterRequest {
  nombreCompleto: string;
  nombreUsuario: string;
  passwordHash: string;
  correo: string;
  telefono: string;
  cui: string;
  fechaNacimiento: string;
  tipoUsuario: 'CLIENTE' | 'FREELANCER';
}

export interface LoginResponse {
  token: string;
  idUsuario: number;
  tipo: string;
  nombre: string;
}