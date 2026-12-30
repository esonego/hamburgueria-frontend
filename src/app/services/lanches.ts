import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lanches, NovoLanche } from '../interfaces/lanches';

@Injectable({
  providedIn: 'root',
})
export class LanchesService {
  private apiUrl = 'http://localhost:8080/lanches';

  constructor(private http: HttpClient) {}

  getLanches(nome?: string, ordemPreco?: 'asc' | 'desc'): Observable<Lanches[]> {
    let params = new HttpParams();
    if (nome) params = params.set('nome', nome);
    if (ordemPreco) params = params.set('ordemPreco', ordemPreco);

    return this.http.get<Lanches[]>(this.apiUrl, { params });
  }

  getLancheId(id: number): Observable<Lanches> {
    return this.http.get<Lanches>(`${this.apiUrl}/${id}`);
  }

  cadastrarLanche(lanche: NovoLanche): Observable<Lanches> {
    return this.http.post<Lanches>(this.apiUrl, lanche);
  }

  editarLanche(id: number, lanche: NovoLanche): Observable<Lanches> {
    return this.http.put<Lanches>(`${this.apiUrl}/${id}`, lanche);
  }

  deletarLanche(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
