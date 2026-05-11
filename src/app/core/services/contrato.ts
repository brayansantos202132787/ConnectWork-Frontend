import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Contrato } from '../models/contrato';

@Injectable({
  providedIn: 'root'
})
export class ContratoService {

  private readonly API = 'http://localhost:8080/connectwork/api/contratos';

  constructor(private http: HttpClient) {}

  getMisContratos(): Observable<ApiResponse<Contrato[]>> {
    return this.http.get<ApiResponse<Contrato[]>>(this.API);
  }

  getById(id: number): Observable<ApiResponse<Contrato>> {
    return this.http.get<ApiResponse<Contrato>>(`${this.API}/${id}`);
  }

  cancelar(id: number, motivo: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/${id}/cancelar`, { motivo });
  }
}