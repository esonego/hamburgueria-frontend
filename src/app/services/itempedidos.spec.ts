import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ItemPedidosService } from './itempedidos';

describe('ItemPedidosService', () => {
  let service: ItemPedidosService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/itemPedidos';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ItemPedidosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta a lista', () => {
    service.getItemPedidos(undefined, undefined).subscribe();
    http.expectOne({ method: 'GET', url }).flush([]);
  });

  it('consulta por id', () => {
    service.getItemPedidoId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita', () => {
    const dados = { pedido: { id: 1 }, lanche: { id: 2 }, quantidade: 1, adicionais: [] };
    service.cadastrarItemPedido(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarItemPedido(1, dados).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(dados);
    edicao.flush({});
  });

  it('deleta', () => {
    service.deletarItemPedido(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});


