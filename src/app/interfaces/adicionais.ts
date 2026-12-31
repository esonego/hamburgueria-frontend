import { Lanches } from './lanches';

export interface Adicionais {
  id: number;
  nome: string;
  preco: number;
  lanche: Pick<Lanches, 'id' | 'nome' | 'precoVenda' | 'precoCusto'> | null;
}
