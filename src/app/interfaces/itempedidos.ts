import { Pedidos } from './pedidos';
import { Lanches } from './lanches';
import { Bebidas } from './bebidas';

export interface ItemPedidos {
  id: number;
  valorAtual: number | null;
  pedido: Pedidos;
  lanche: Pick<Lanches, 'id' | 'nome' | 'precoVenda' | 'precoCusto'>;
  bebida: Bebidas;
}

export interface ItemPedidoRequest {
  pedido: Pick<Pedidos, 'id'>;
  lanche: Pick<Lanches, 'id'>;
  bebida: Pick<Bebidas, 'id'>;
}
