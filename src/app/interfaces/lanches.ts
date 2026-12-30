export interface Lanches {
  id: number;
  nome: string;
  precoVenda: number;
  precoCusto: number;
  lucroUnitario: number | null;
  margemPercentual: number | null;
}

export interface NovoLanche {
  nome: string;
  precoVenda: number;
  precoCusto: number;
}
