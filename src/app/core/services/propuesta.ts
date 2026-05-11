import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Propuesta, PropuestaRequest } from '../models/propuesta';

@Injectable({
  providedIn: 'root'
})
export class PropuestaService {

  private readonly API = 'http://localhost:8080/connectwork/api/propuestas';

  constructor(private http: HttpClient) {}

  getPorProyecto(idProyecto: number): Observable<ApiResponse<Propuesta[]>> {
    return this.http.get<ApiResponse<Propuesta[]>>(`${this.API}?proyecto=${idProyecto}`);
  }

  getMisPropuestas(): Observable<ApiResponse<Propuesta[]>> {
    return this.http.get<ApiResponse<Propuesta[]>>(`${this.API}/mias`);
  }

  enviar(propuesta: PropuestaRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.API, propuesta);
  }

  aceptar(idPropuesta: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/${idPropuesta}/aceptar`, {});
  }

  rechazar(idPropuesta: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/${idPropuesta}/rechazar`, {});
  }

  retirar(idPropuesta: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API}/${idPropuesta}`);
  }
}