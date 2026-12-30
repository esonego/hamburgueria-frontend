import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ingredientes, IngredienteRequest } from '../interfaces/ingredientes';

@Injectable({
  providedIn: 'root',
})
export class IngredientesService {
  private apiUrl = 'http://localhost:8080/ingredientes';

  constructor(private http: HttpClient) {}

  getIngredientes(lancheId?: number, ingredientes?: string): Observable<Ingredientes[]> {
    let params = new HttpParams();
    if (lancheId !== undefined) params = params.set('lancheId', lancheId);
    if (ingredientes !== undefined) params = params.set('ingredientes', ingredientes);

    return this.http.get<Ingredientes[]>(this.apiUrl, { params });
  }

  getIngredienteId(id: number): Observable<Ingredientes> {
    return this.http.get<Ingredientes>(`${this.apiUrl}/${id}`);
  }

  cadastrarIngrediente(ingrediente: IngredienteRequest): Observable<Ingredientes> {
    return this.http.post<Ingredientes>(this.apiUrl, ingrediente);
  }

  editarIngrediente(id: number, ingrediente: IngredienteRequest): Observable<Ingredientes> {
    return this.http.put<Ingredientes>(`${this.apiUrl}/${id}`, ingrediente);
  }

  deletarIngrediente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

