import { Clientes } from './clientes';
import { ItemPedidos } from './itempedidos';

export interface Pedidos {
  id: number;
  cliente: Clientes;
  dataPedido: string;
}

export interface PedidoRequest {
  cliente: Pick<Clientes, 'id'>;
}

export interface PedidosResumo {
  pedido: Pedidos;
  itens: ItemPedidos[];
  totalAtual: number | null;
}
