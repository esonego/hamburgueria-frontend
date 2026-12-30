# Hamburgueria App

Frontend para o sistema de uma hamburgueria, desenvolvido em Angular e TypeScript para consumir a Hamburgueria API.

## Stack

<p align="left"><img src="https://skillicons.dev/icons?i=angular,typescript,sass,html,nodejs,npm" /> </p>

## Funcionalidades

- Consultar os lanches cadastrados no cardápio.
- Cadastrar, editar e excluir lanches pela página de produtos.
- Comunicar com a API através dos services do Angular.

Os services de bebidas, ingredientes, clientes, pedidos e itens de pedidos também estão disponíveis na camada de integração.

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

Acesse http://localhost:4200 no navegador. Para carregar e cadastrar os lanches, a [Hamburgueria API](https://github.com/esonego/hamburgueria-backend) deve estar disponível em http://localhost:8080.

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
