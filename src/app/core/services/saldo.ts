import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Saldo, RecargaSaldo } from '../models/saldo';

@Injectable({
  providedIn: 'root'
})
export class SaldoService {

  private readonly API = 'http://localhost:8080/connectwork/api/saldo';

  constructor(private http: HttpClient) {}

  getMiSaldo(): Observable<ApiResponse<Saldo>> {
    return this.http.get<ApiResponse<Saldo>>(this.API);
  }

  getSaldoGlobal(): Observable<ApiResponse<{ saldoGlobal: number }>> {
    return this.http.get<ApiResponse<{ saldoGlobal: number }>>(`${this.API}/global`);
  }

  getHistorialRecargas(): Observable<ApiResponse<RecargaSaldo[]>> {
    return this.http.get<ApiResponse<RecargaSaldo[]>>(`${this.API}/recargas`);
  }

  recargar(monto: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.API}/recargar`, { monto });
  }
}