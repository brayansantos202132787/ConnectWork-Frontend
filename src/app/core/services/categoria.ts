import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Categoria, CategoriaRequest } from '../models/categoria';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {

  private readonly API = 'http://localhost:8080/connectwork/api/categorias';

  constructor(private http: HttpClient) {}

  getTodas(): Observable<ApiResponse<Categoria[]>> {
    return this.http.get<ApiResponse<Categoria[]>>(this.API);
  }

  crear(categoria: CategoriaRequest): Observable<ApiResponse<Categoria>> {
    return this.http.post<ApiResponse<Categoria>>(this.API, categoria);
  }

  editar(id: number, categoria: CategoriaRequest): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API}/${id}`, categoria);
  }

  toggleActiva(id: number, activa: boolean): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.API}/${id}/estado`, { activa });
  }
}