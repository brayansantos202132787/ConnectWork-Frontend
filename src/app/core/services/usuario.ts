import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Usuario } from '../models/usuario';
import { PerfilCliente, PerfilFreelancer } from '../models/perfil';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private readonly API = 'http://localhost:8080/connectwork/api';

  constructor(private http: HttpClient) {}

  getMe(): Observable<ApiResponse<Usuario>> {
    return this.http.get<ApiResponse<Usuario>>(`${this.API}/usuarios/me`);
  }

  getTodos(): Observable<ApiResponse<Usuario[]>> {
    return this.http.get<ApiResponse<Usuario[]>>(`${this.API}/usuarios`);
  }

  getById(id: number): Observable<ApiResponse<Usuario>> {
    return this.http.get<ApiResponse<Usuario>>(`${this.API}/usuarios/${id}`);
  }

  toggleEstado(id: number, estado: boolean): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.API}/usuarios/${id}/estado`, { estado });
  }

  // Perfil Cliente
  getPerfilCliente(id?: number): Observable<ApiResponse<PerfilCliente>> {
    const url = id ? `${this.API}/perfil/cliente/${id}` : `${this.API}/perfil/cliente`;
    return this.http.get<ApiResponse<PerfilCliente>>(url);
  }

  crearPerfilCliente(perfil: PerfilCliente): Observable<ApiResponse<PerfilCliente>> {
    return this.http.post<ApiResponse<PerfilCliente>>(`${this.API}/perfil/cliente`, perfil);
  }

  actualizarPerfilCliente(perfil: PerfilCliente): Observable<ApiResponse<PerfilCliente>> {
    return this.http.put<ApiResponse<PerfilCliente>>(`${this.API}/perfil/cliente`, perfil);
  }

  // Perfil Freelancer
  getPerfilFreelancer(id?: number): Observable<ApiResponse<PerfilFreelancer>> {
    const url = id ? `${this.API}/perfil/freelancer/${id}` : `${this.API}/perfil/freelancer`;
    return this.http.get<ApiResponse<PerfilFreelancer>>(url);
  }

  crearPerfilFreelancer(perfil: PerfilFreelancer): Observable<ApiResponse<PerfilFreelancer>> {
    return this.http.post<ApiResponse<PerfilFreelancer>>(`${this.API}/perfil/freelancer`, perfil);
  }

  actualizarPerfilFreelancer(perfil: PerfilFreelancer): Observable<ApiResponse<PerfilFreelancer>> {
    return this.http.put<ApiResponse<PerfilFreelancer>>(`${this.API}/perfil/freelancer`, perfil);
  }
}