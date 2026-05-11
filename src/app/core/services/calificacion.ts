import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response';
import { Calificacion, CalificacionRequest } from '../models/calificacion';

@Injectable({
  providedIn: 'root'
})
export class CalificacionService {

  private readonly API = 'http://localhost:8080/connectwork/api/calificaciones';

  constructor(private http: HttpClient) {}

  getPorFreelancer(idFreelancer: number): Observable<ApiResponse<Calificacion[]>> {
    return this.http.get<ApiResponse<Calificacion[]>>(`${this.API}?freelancer=${idFreelancer}`);
  }

  calificar(calificacion: CalificacionRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.API, calificacion);
  }
}