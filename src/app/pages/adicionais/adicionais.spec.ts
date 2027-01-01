import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdicionaisComponent } from './adicionais';

describe('Adicionais', () => {
  let fixture: ComponentFixture<AdicionaisComponent>;
  let component: AdicionaisComponent;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/adicionais';
  const lanche = { id: 3, nome: 'Lanche', precoVenda: 20, precoCusto: 10, lucroUnitario: null, margemPercentual: null };
  const adicional = { id: 2, nome: 'Queijo', preco: 2, lanche: null };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdicionaisComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(AdicionaisComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(url).flush([adicional]);
    http.expectOne('http://localhost:8080/lanches').flush([lanche]);
    for (const dialogo of [component.modalCadastro.nativeElement, component.modalExcluir.nativeElement]) {
      dialogo.showModal = () => dialogo.setAttribute('open', '');
      dialogo.close = () => dialogo.removeAttribute('open');
    }
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  it('cadastra adicional específico e atualiza a lista', () => {
    component.abrirCadastro();
    component.formAdicional.setValue({ nome: ' Bacon ', preco: 3, lancheId: 3 });
    component.salvar();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({ nome: 'Bacon', preco: 3, lanche: { id: 3 } });
    request.flush({ id: 4, nome: 'Bacon', preco: 3, lanche });
    http.expectOne(url).flush([adicional]);
    expect(component.modalCadastro.nativeElement.open).toBe(false);
  });

  it('edita adicional universal e mantém o modal aberto em caso de erro', () => {
    component.abrirCadastro(adicional);
    expect(component.formAdicional.value).toEqual({ nome: 'Queijo', preco: 2, lancheId: null });
    component.formAdicional.patchValue({ preco: 4 });
    component.salvar();
    const request = http.expectOne({ method: 'PUT', url: url + '/2' });
    expect(request.request.body.lanche).toBeNull();
    request.flush(null, { status: 400, statusText: 'Erro' });
    expect(component.erroSalvar).toBe(true);
    expect(component.modalCadastro.nativeElement.open).toBe(true);
  });

  it('exige confirmação para excluir e atualiza a lista', () => {
    component.abrirExcluir(adicional);
    component.fecharExcluir();
    http.expectNone({ method: 'DELETE', url: url + '/2' });
    component.abrirExcluir(adicional);
    component.excluir();
    http.expectOne({ method: 'DELETE', url: url + '/2' }).flush(null);
    http.expectOne(url).flush([]);
    expect(component.mensagem).toContain('excluído');
  });
});
