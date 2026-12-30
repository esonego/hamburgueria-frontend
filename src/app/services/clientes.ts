import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Clientes, ClienteRequest } from '../interfaces/clientes';

@Injectable({
  providedIn: 'root',
})
export class ClientesService {
  private apiUrl = 'http://localhost:8080/clientes';

  constructor(private http: HttpClient) {}

  getClientes(nome?: string, email?: string): Observable<Clientes[]> {
    let params = new HttpParams();
    if (nome !== undefined) params = params.set('nome', nome);
    if (email !== undefined) params = params.set('email', email);

    return this.http.get<Clientes[]>(this.apiUrl, { params });
  }

  getClienteId(id: number): Observable<Clientes> {
    return this.http.get<Clientes>(`${this.apiUrl}/${id}`);
  }

  cadastrarCliente(cliente: ClienteRequest): Observable<Clientes> {
    return this.http.post<Clientes>(this.apiUrl, cliente);
  }

  editarCliente(id: number, cliente: ClienteRequest): Observable<Clientes> {
    return this.http.put<Clientes>(`${this.apiUrl}/${id}`, cliente);
  }

  deletarCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
