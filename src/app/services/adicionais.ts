import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Adicionais, AdicionalRequest } from '../interfaces/adicionais';

@Injectable({ providedIn: 'root' })
export class AdicionaisService {
  private apiUrl = 'http://localhost:8080/adicionais';

  constructor(private http: HttpClient) {}

  getAdicionais(lancheId?: number): Observable<Adicionais[]> {
    let params = new HttpParams();
    if (lancheId !== undefined) params = params.set('lancheId', lancheId);
    return this.http.get<Adicionais[]>(this.apiUrl, { params });
  }

  getAdicionalId(id: number): Observable<Adicionais> {
    return this.http.get<Adicionais>(`${this.apiUrl}/${id}`);
  }

  cadastrarAdicional(adicional: AdicionalRequest): Observable<Adicionais> {
    return this.http.post<Adicionais>(this.apiUrl, adicional);
  }

  editarAdicional(id: number, adicional: AdicionalRequest): Observable<Adicionais> {
    return this.http.put<Adicionais>(`${this.apiUrl}/${id}`, adicional);
  }

  deletarAdicional(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
