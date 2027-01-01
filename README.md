# Hamburgueria App

Frontend para o sistema de uma hamburgueria, desenvolvido em Angular e TypeScript para consumir a Hamburgueria API.

## Stack

<p align="left"><img src="https://skillicons.dev/icons?i=angular,typescript,sass,html,nodejs,npm" /> </p>

## Funcionalidades

- Consultar, cadastrar, editar e excluir lanches e bebidas na página de produtos.
- Informar os ingredientes no cadastro e na edição de lanches.
- Cadastrar, editar e excluir adicionais para todos os lanches ou para um lanche específico.
- Cadastrar e editar pedidos com lanches, bebidas e adicionais.
- Consultar o resumo, finalizar e excluir pedidos em andamento.

## Como executar

1) Clone o repositório

   ```bash
   git clone https://github.com/esonego/hamburgueria-frontend.git
   ```

2) Entre no caminho

   ```bash
   cd hamburgueria-frontend
   ```

3) Instale as dependências

   ```bash
   npm install
   ```

4) Execute a aplicação

   ```bash
   npm start
   ```

Acesse http://localhost:4200 no navegador. Para consultar e cadastrar os dados, a [Hamburgueria API](https://github.com/esonego/hamburgueria-backend) deve estar disponível em http://localhost:8080.

Para executar os testes

```bash
npm test -- --watch=false
```

## Estrutura do projeto

```
src/
├── app/
│   ├── interfaces/     # Dados utilizados na aplicação
│   ├── pages/          # Páginas da aplicação
│   ├── services/       # Comunicação com a API
│   └── shared/         # Componentes compartilhados
├── main.ts             # Inicialização da aplicação
└── styles.scss         # Estilos globais
```
