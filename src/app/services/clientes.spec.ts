import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClientesService } from './clientes';

describe('ClientesService', () => {
  let service: ClientesService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/clientes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ClientesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta a lista', () => {
    service.getClientes(undefined, undefined).subscribe();
    http.expectOne({ method: 'GET', url }).flush([]);
  });

  it('consulta por id', () => {
    service.getClienteId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita', () => {
    const dados = { nome: 'Teste', sobrenome: 'Teste', email: 'teste@example.com', telefone: '11999999999', cep: '01001000', rua: 'Rua Teste', numero: 1 };
    service.cadastrarCliente(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarCliente(1, dados).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(dados);
    edicao.flush({});
  });

  it('deleta', () => {
    service.deletarCliente(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});
