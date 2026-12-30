export interface Bebidas {
  id: number;
  nome: string;
  precoVenda: number;
  precoCusto: number;
}

export interface BebidaRequest {
  nome: string;
  precoVenda: number;
  precoCusto: number;
}
