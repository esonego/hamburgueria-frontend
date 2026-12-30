import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ItemPedidos, ItemPedidoRequest } from '../interfaces/itempedidos';

@Injectable({
  providedIn: 'root',
})
export class ItemPedidosService {
  private apiUrl = 'http://localhost:8080/itemPedidos';

  constructor(private http: HttpClient) {}

  getItemPedidos(pedidoId?: number, lancheId?: number): Observable<ItemPedidos[]> {
    let params = new HttpParams();
    if (pedidoId !== undefined) params = params.set('pedidoId', pedidoId);
    if (lancheId !== undefined) params = params.set('lancheId', lancheId);

    return this.http.get<ItemPedidos[]>(this.apiUrl, { params });
  }

  getItemPedidoId(id: number): Observable<ItemPedidos> {
    return this.http.get<ItemPedidos>(`${this.apiUrl}/${id}`);
  }

  cadastrarItemPedido(itemPedido: ItemPedidoRequest): Observable<ItemPedidos> {
    return this.http.post<ItemPedidos>(this.apiUrl, itemPedido);
  }

  editarItemPedido(id: number, itemPedido: ItemPedidoRequest): Observable<ItemPedidos> {
    return this.http.put<ItemPedidos>(`${this.apiUrl}/${id}`, itemPedido);
  }

  deletarItemPedido(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

