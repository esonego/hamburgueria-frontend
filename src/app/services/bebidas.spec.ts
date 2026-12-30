import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BebidasService } from './bebidas';

describe('BebidasService', () => {
  let service: BebidasService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/bebidas';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BebidasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta a lista', () => {
    service.getBebidas(undefined, undefined).subscribe();
    http.expectOne({ method: 'GET', url }).flush([]);
  });

  it('consulta por id', () => {
    service.getBebidaId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita', () => {
    const dados = { nome: 'Teste', precoVenda: 10, precoCusto: 5 };
    service.cadastrarBebida(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarBebida(1, dados).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(dados);
    edicao.flush({});
  });

  it('deleta', () => {
    service.deletarBebida(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});
