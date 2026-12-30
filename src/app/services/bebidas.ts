import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bebidas, BebidaRequest } from '../interfaces/bebidas';

@Injectable({
  providedIn: 'root',
})
export class BebidasService {
  private apiUrl = 'http://localhost:8080/bebidas';

  constructor(private http: HttpClient) {}

  getBebidas(nome?: string, ordemPreco?: 'asc' | 'desc'): Observable<Bebidas[]> {
    let params = new HttpParams();
    if (nome !== undefined) params = params.set('nome', nome);
    if (ordemPreco !== undefined) params = params.set('ordemPreco', ordemPreco);

    return this.http.get<Bebidas[]>(this.apiUrl, { params });
  }

  getBebidaId(id: number): Observable<Bebidas> {
    return this.http.get<Bebidas>(`${this.apiUrl}/${id}`);
  }

  cadastrarBebida(bebida: BebidaRequest): Observable<Bebidas> {
    return this.http.post<Bebidas>(this.apiUrl, bebida);
  }

  editarBebida(id: number, bebida: BebidaRequest): Observable<Bebidas> {
    return this.http.put<Bebidas>(`${this.apiUrl}/${id}`, bebida);
  }

  deletarBebida(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
