export interface Clientes {
  id: number;
  nome: string;
  sobrenome: string;
  email: string;
  telefone: string;
  cep: string;
  rua: string;
  numero: number;
  complemento: string | null;
}

export interface ClienteRequest {
  nome: string;
  sobrenome: string;
  email: string;
  telefone: string;
  cep: string;
  rua: string;
  numero: number;
  complemento?: string | null;
}
