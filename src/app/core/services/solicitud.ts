import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { SolicitudHabilidad, SolicitudCategoria, SolicitudRequest } from '../models/solicitud';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {

  private readonly API = 'http://localhost:8080/connectwork/api/solicitudes';

  constructor(private http: HttpClient) {}

  // Habilidades
  getSolicitudesHabilidad(): Observable<ApiResponse<SolicitudHabilidad[]>> {
    return this.http.get<ApiResponse<SolicitudHabilidad[]>>(`${this.API}/habilidades`);
  }

  solicitarHabilidad(solicitud: SolicitudRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/habilidades`, solicitud);
  }

  resolverHabilidad(id: number, decision: 'ACEPTADA' | 'RECHAZADA'): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API}/habilidades/${id}`, { decision });
  }

  // Categorías
  getSolicitudesCategoria(): Observable<ApiResponse<SolicitudCategoria[]>> {
    return this.http.get<ApiResponse<SolicitudCategoria[]>>(`${this.API}/categorias`);
  }

  solicitarCategoria(solicitud: SolicitudRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/categorias`, solicitud);
  }

  resolverCategoria(id: number, decision: 'ACEPTADA' | 'RECHAZADA'): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API}/categorias/${id}`, { decision });
  }
}