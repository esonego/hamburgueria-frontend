import { Clientes } from './clientes';
import { ItemPedidoRequest, ItemPedidos } from './itempedidos';

export interface Pedidos {
  id: number;
  cliente: Clientes | null;
  dataPedido: string;
  finalizado: boolean;
}

export interface PedidoRequest {
  cliente?: Pick<Clientes, 'id'> | null;
  itens?: ItemPedidoRequest[];
}

export interface PedidosResumo {
  pedido: Pedidos;
  itens: ItemPedidos[];
  totalPedido: number | null;
  totalAtual: number | null;
}
