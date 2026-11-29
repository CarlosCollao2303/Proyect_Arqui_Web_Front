import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { TriajeHistorial, TriajeRequest, TriajeResultado } from '../models/Triaje';

@Injectable({
  providedIn: 'root',
})
export class Triajeservice {
  private apiURL = `${environment.base}/api/triaje`;

  constructor(private http: HttpClient) {}

  // Envía los síntomas al asistente de IA y devuelve la orientación
  analizar(pedido: TriajeRequest): Observable<TriajeResultado> {
    return this.http.post<TriajeResultado>(`${this.apiURL}/Analizar`, pedido);
  }

  // Historial de consultas del usuario logueado
  getMisConsultas(): Observable<TriajeHistorial[]> {
    return this.http.get<TriajeHistorial[]>(`${this.apiURL}/mis-consultas`);
  }
}
