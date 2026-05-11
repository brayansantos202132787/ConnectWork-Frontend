import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Entrega, EntregaRequest } from '../models/entrega';

@Injectable({
  providedIn: 'root'
})
export class EntregaService {

  private readonly API = 'http://localhost:8080/connectwork/api/entregas';

  constructor(private http: HttpClient) {}

  getPorContrato(idContrato: number): Observable<ApiResponse<Entrega[]>> {
    return this.http.get<ApiResponse<Entrega[]>>(`${this.API}?contrato=${idContrato}`);
  }

  subir(entrega: EntregaRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.API, entrega);
  }

  aprobar(idEntrega: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/${idEntrega}/aprobar`, {});
  }

  rechazar(idEntrega: number, motivo: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/${idEntrega}/rechazar`, { motivo });
  }
}