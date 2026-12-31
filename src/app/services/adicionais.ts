import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Adicionais } from '../interfaces/adicionais';

@Injectable({ providedIn: 'root' })
export class AdicionaisService {
  private apiUrl = 'http://localhost:8080/adicionais';

  constructor(private http: HttpClient) {}

  getAdicionais(lancheId: number): Observable<Adicionais[]> {
    const params = new HttpParams().set('lancheId', lancheId);
    return this.http.get<Adicionais[]>(this.apiUrl, { params });
  }
}
