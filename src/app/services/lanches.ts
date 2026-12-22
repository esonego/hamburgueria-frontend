import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lanches } from '../interfaces/lanches';

@Injectable({
  providedIn: 'root',
})
export class LanchesService {
  private apiUrl = 'http://localhost:8080/api/lanches';

  constructor(private http: HttpClient) {}

  getLanches(): Observable<Lanches[]> {
    return this.http.get<Lanches[]>(this.apiUrl);
  }
}
