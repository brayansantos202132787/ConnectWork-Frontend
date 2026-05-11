import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { FiltroFecha } from '../models/reporte';

@Injectable({
  providedIn: 'root'
})
export class ReporteService {

  private readonly API = 'http://localhost:8080/connectwork/api/reportes';

  constructor(private http: HttpClient) {}

  private params(filtro: FiltroFecha): HttpParams {
    return new HttpParams()
      .set('desde', filtro.desde)
      .set('hasta', filtro.hasta);
  }

  // Admin
  topFreelancers(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/top-freelancers`, { params: this.params(filtro) });
  }

  topCategorias(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/top-categorias`, { params: this.params(filtro) });
  }

  ingresosPlataforma(filtro: FiltroFecha): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.API}/ingresos-plataforma`, { params: this.params(filtro) });
  }

  historialComisiones(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/historial-comisiones`);
  }

  // Cliente
  proyectosCliente(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/proyectos-cliente`, { params: this.params(filtro) });
  }

  recargasCliente(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/recargas-cliente`);
  }

  gastoCategoria(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/gasto-categoria`, { params: this.params(filtro) });
  }

  // Freelancer
  contratosFreelancer(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/contratos-freelancer`, { params: this.params(filtro) });
  }

  propuestasFreelancer(filtro: FiltroFecha): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/propuestas-freelancer`, { params: this.params(filtro) });
  }

  topCatFreelancer(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API}/top-cats-freelancer`);
  }
}