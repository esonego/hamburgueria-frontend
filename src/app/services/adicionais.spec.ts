import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdicionaisService } from './adicionais';

describe('AdicionaisService', () => {
  let service: AdicionaisService;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/adicionais';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AdicionaisService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta todos ou os disponíveis para um lanche', () => {
    service.getAdicionais().subscribe();
    http.expectOne(url).flush([]);
    service.getAdicionais(3).subscribe();
    http.expectOne(url + '?lancheId=3').flush([]);
  });

  it('consulta, cadastra, edita e exclui', () => {
    const dados = { nome: 'Queijo', preco: 2, lanche: null };
    service.getAdicionalId(1).subscribe();
    http.expectOne({ method: 'GET', url: url + '/1' }).flush({});
    service.cadastrarAdicional(dados).subscribe();
    const cadastro = http.expectOne({ method: 'POST', url });
    expect(cadastro.request.body).toEqual(dados);
    cadastro.flush({});
    service.editarAdicional(1, dados).subscribe();
    http.expectOne({ method: 'PUT', url: url + '/1' }).flush({});
    service.deletarAdicional(1).subscribe();
    http.expectOne({ method: 'DELETE', url: url + '/1' }).flush(null);
  });
});
