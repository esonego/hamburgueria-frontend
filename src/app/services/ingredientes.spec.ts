import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IngredientesService } from './ingredientes';

describe('IngredientesService', () => {
  let service: IngredientesService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/ingredientes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(IngredientesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta a lista', () => {
    service.getIngredientes(undefined, undefined).subscribe();
    http.expectOne({ method: 'GET', url }).flush([]);
  });

  it('consulta por id', () => {
    service.getIngredienteId(1).subscribe();
    http.expectOne({ method: 'GET', url: `${url}/1` }).flush({});
  });

  it('cadastra e edita', () => {
    const dados = { lanche: { id: 1 }, ingredientes: 'Teste' };
    service.cadastrarIngrediente(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarIngrediente(1, dados).subscribe();
    const edicao = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(edicao.request.body).toEqual(dados);
    edicao.flush({});
  });

  it('deleta', () => {
    service.deletarIngrediente(1).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
  });
});
