import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LanchesService {
  private apiUrl = 'http://localhost:8080/api/lanches';

  constructor(private http: HttpClient) {}

  getLanches() {
    return this.http.get(this.apiUrl);
  }
}
