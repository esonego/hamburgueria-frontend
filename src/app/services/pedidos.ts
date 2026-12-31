import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pedidos, PedidoRequest, PedidosResumo } from '../interfaces/pedidos';

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private apiUrl = 'http://localhost:8080/pedidos';

  constructor(private http: HttpClient) {}

  getPedidos(clienteId?: number, data?: string): Observable<Pedidos[]> {
    let params = new HttpParams();
    if (clienteId !== undefined) params = params.set('clienteId', clienteId);
    if (data !== undefined) params = params.set('data', data);
    return this.http.get<Pedidos[]>(this.apiUrl, { params });
  }

  getPedidoId(id: number): Observable<Pedidos> {
    return this.http.get<Pedidos>(`${this.apiUrl}/${id}`);
  }

  cadastrarPedido(pedido: PedidoRequest): Observable<Pedidos> {
    return this.http.post<Pedidos>(this.apiUrl, pedido);
  }

  editarPedido(id: number, pedido: PedidoRequest): Observable<Pedidos> {
    return this.http.put<Pedidos>(`${this.apiUrl}/${id}`, pedido);
  }

  deletarPedido(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  finalizarPedido(id: number): Observable<Pedidos> {
    return this.http.patch<Pedidos>(`${this.apiUrl}/${id}/finalizar`, null);
  }

  getPedidoResumo(id: number): Observable<PedidosResumo> {
    return this.http.get<PedidosResumo>(`${this.apiUrl}/${id}/resumo`);
  }
}
