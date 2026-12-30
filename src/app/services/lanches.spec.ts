import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LanchesService } from './lanches';

describe('LanchesService', () => {
  let service: LanchesService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/lanches';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LanchesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta lanches com filtros', () => {
    service.getLanches('salada', 'asc').subscribe();
    const request = http.expectOne((req) => req.url === url);
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('nome')).toBe('salada');
    expect(request.request.params.get('ordemPreco')).toBe('asc');
    request.flush([]);
  });

  it('consulta por id', () => {
    service.getLancheId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita um lanche', () => {
    const lanche = { nome: 'Teste', precoVenda: 20, precoCusto: 10 };
    service.cadastrarLanche(lanche).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(lanche);
    cadastro.flush({});
    service.editarLanche(1, lanche).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(lanche);
    edicao.flush({});
  });

  it('deleta um lanche', () => {
    service.deletarLanche(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});
