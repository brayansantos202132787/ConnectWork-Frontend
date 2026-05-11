import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Habilidad, HabilidadRequest } from '../models/habilidad';

@Injectable({
  providedIn: 'root'
})
export class HabilidadService {

  private readonly API = 'http://localhost:8080/connectwork/api/habilidades';

  constructor(private http: HttpClient) {}

  getTodas(): Observable<ApiResponse<Habilidad[]>> {
    return this.http.get<ApiResponse<Habilidad[]>>(this.API);
  }

  getPorCategoria(idCategoria: number): Observable<ApiResponse<Habilidad[]>> {
    return this.http.get<ApiResponse<Habilidad[]>>(`${this.API}?categoria=${idCategoria}`);
  }

  crear(habilidad: HabilidadRequest): Observable<ApiResponse<Habilidad>> {
    return this.http.post<ApiResponse<Habilidad>>(this.API, habilidad);
  }

  editar(id: number, habilidad: HabilidadRequest): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API}/${id}`, habilidad);
  }

  toggleActiva(id: number, activa: boolean): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.API}/${id}/estado`, { activa });
  }
}