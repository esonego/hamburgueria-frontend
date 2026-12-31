import { Pedidos } from './pedidos';
import { Lanches } from './lanches';
import { Bebidas } from './bebidas';

export interface AdicionalItem {
  id: number;
  nome: string;
  precoUnitario: number;
}

export interface ItemPedidos {
  id: number;
  pedido: Pedidos;
  lanche: Pick<Lanches, 'id' | 'nome' | 'precoVenda' | 'precoCusto'> | null;
  bebida: Bebidas | null;
  quantidade: number;
  precoUnitario: number;
  adicionais: AdicionalItem[];
  valorTotal: number | null;
  valorAtual: number | null;
}

export interface ItemPedidoRequest {
  pedido?: Pick<Pedidos, 'id'>;
  lanche?: Pick<Lanches, 'id'> | null;
  bebida?: Pick<Bebidas, 'id'> | null;
  quantidade: number;
  adicionais?: number[];
}
