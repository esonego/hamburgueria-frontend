import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PedidosService } from './pedidos';

describe('PedidosService', () => {
  let service: PedidosService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/pedidos';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PedidosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta a lista', () => {
    service.getPedidos(undefined, undefined).subscribe();
    http.expectOne({ method: 'GET', url }).flush([]);
  });

  it('consulta por id', () => {
    service.getPedidoId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita', () => {
    const dados = { cliente: { id: 1 } };
    service.cadastrarPedido(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarPedido(1, dados).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(dados);
    edicao.flush({});
  });

  it('deleta', () => {
    service.deletarPedido(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});

describe('PedidosService resumo', () => {
  it('consulta o resumo por id', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(PedidosService);
    const http = TestBed.inject(HttpTestingController);
    service.getPedidoResumo(1).subscribe();
    http.expectOne({ method: 'GET', url: 'http://localhost:8080/pedidos/1/resumo' }).flush({});
    http.verify();
  });
});
