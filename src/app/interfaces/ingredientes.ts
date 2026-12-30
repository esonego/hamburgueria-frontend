import { Lanches } from './lanches';

export interface Ingredientes {
  id: number;
  lanche: Pick<Lanches, 'id' | 'nome' | 'precoVenda' | 'precoCusto'>;
  ingredientes: string;
}

export interface IngredienteRequest {
  lanche: Pick<Lanches, 'id'>;
  ingredientes: string;
}
