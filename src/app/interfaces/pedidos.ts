import { Clientes } from './clientes';
import { Lanches } from './lanches';
import { Bebidas } from './bebidas';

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
  itens: {
    id: number;
    pedido: Pedidos;
    lanche: Pick<Lanches, 'id' | 'nome' | 'precoVenda' | 'precoCusto'>;
    bebida: Bebidas;
  }[];
  totalAtual: number;
}
