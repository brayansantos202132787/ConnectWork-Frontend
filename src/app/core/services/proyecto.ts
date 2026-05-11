import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Proyecto, ProyectoRequest } from '../models/proyecto';

@Injectable({
  providedIn: 'root'
})
export class ProyectoService {

  private readonly API = 'http://localhost:8080/connectwork/api/proyectos';

  constructor(private http: HttpClient) {}

  getAbiertos(filtros?: { categoria?: number; habilidad?: number; presMin?: number; presMax?: number }): Observable<ApiResponse<Proyecto[]>> {
    let params = new HttpParams();
    if (filtros?.categoria) params = params.set('categoria', filtros.categoria);
    if (filtros?.habilidad) params = params.set('habilidad', filtros.habilidad);
    if (filtros?.presMin)   params = params.set('presMin', filtros.presMin);
    if (filtros?.presMax)   params = params.set('presMax', filtros.presMax);
    return this.http.get<ApiResponse<Proyecto[]>>(this.API, { params });
  }

  getMisProyectos(): Observable<ApiResponse<Proyecto[]>> {
    return this.http.get<ApiResponse<Proyecto[]>>(this.API);
  }

  getById(id: number): Observable<ApiResponse<Proyecto>> {
    return this.http.get<ApiResponse<Proyecto>>(`${this.API}/${id}`);
  }

  crear(proyecto: ProyectoRequest): Observable<ApiResponse<Proyecto>> {
    return this.http.post<ApiResponse<Proyecto>>(this.API, proyecto);
  }

  editar(id: number, proyecto: ProyectoRequest): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API}/${id}`, proyecto);
  }

  cancelar(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/${id}`);
  }
}