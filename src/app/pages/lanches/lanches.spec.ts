import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LanchesComponent } from './lanches';

describe('Lanches', () => {
  let component: LanchesComponent;
  let fixture: ComponentFixture<LanchesComponent>;
  let http: HttpTestingController;
  const url = 'http://localhost:8080/lanches';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanchesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LanchesComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('mostra os lanches e preços recebidos', () => {
    expect(fixture.nativeElement.textContent).toContain('Carregando lanches');
    http.expectOne(url).flush([{
      id: 1, nome: 'Lanche teste', precoVenda: 20, precoCusto: 10,
      lucroUnitario: 10, margemPercentual: 50,
    }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Lanche teste');
    expect(fixture.nativeElement.textContent).toContain('20,00');
    expect(fixture.nativeElement.textContent).toContain('10,00');
  });

  it('permite tentar novamente após erro e mostra a lista vazia', () => {
    http.expectOne(url).flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar');
    component.carregarLanches();
    http.expectOne(url).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum lanche cadastrado');
  });

  it('envia o cadastro e mantém o formulário em caso de erro', () => {
    http.expectOne(url).flush([]);
    component.formLanche.setValue({ nome: ' Lanche teste ', precoVenda: 20, precoCusto: 10 });
    component.cadastrarProduto();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body.nome).toBe('Lanche teste');
    request.flush(null, { status: 500, statusText: 'Erro' });
    expect(component.erroCadastro).toBe(true);
    expect(component.cadastrando).toBe(false);
    expect(component.formLanche.value.nome).toBe(' Lanche teste ');
  });
});
