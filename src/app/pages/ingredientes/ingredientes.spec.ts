import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IngredientesComponent } from './ingredientes';

describe('Ingredientes', () => {
  const lanche = { id: 1, nome: 'Lanche teste', precoVenda: 20, precoCusto: 10, lucroUnitario: 10, margemPercentual: 50 };
  const ingrediente = { id: 2, lanche, ingredientes: 'Queijo' };
  const url = 'http://localhost:8080/ingredientes';

  async function preparar() {
    await TestBed.configureTestingModule({
      imports: [IngredientesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(IngredientesComponent);
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    component.modal.nativeElement.showModal = () => {};
    component.abrir(lanche);
    const request = http.expectOne((req) => req.url === url && req.params.get('lancheId') === '1');
    expect(request.request.method).toBe('GET');
    request.flush([ingrediente]);
    fixture.detectChanges();
    return { component, fixture, http };
  }

  it('consulta os ingredientes do lanche', async () => {
    const { fixture, http } = await preparar();
    expect(fixture.nativeElement.textContent).toContain('Queijo');
    http.verify();
  });

  it('cadastra ingredientes para o lanche', async () => {
    const { component, http } = await preparar();
    component.formModal.nativeElement.close = () => {};
    component.formIngrediente.setValue({ ingredientes: 'Tomate' });
    component.salvar();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({ lanche: { id: 1 }, ingredientes: 'Tomate' });
    request.flush(ingrediente);
    http.expectOne((req) => req.url === url && req.params.get('lancheId') === '1').flush([ingrediente]);
    http.verify();
  });

  it('edita os ingredientes selecionados', async () => {
    const { component, http } = await preparar();
    component.formModal.nativeElement.showModal = () => {};
    component.formModal.nativeElement.close = () => {};
    component.abrirFormulario(ingrediente);
    expect(component.formIngrediente.value.ingredientes).toBe('Queijo');
    component.salvar();
    http.expectOne({ method: 'PUT', url: `${url}/2` }).flush(ingrediente);
    http.expectOne((req) => req.url === url).flush([ingrediente]);
    http.verify();
  });

  it('confirma a exclusão antes de enviar DELETE', async () => {
    const { component, http } = await preparar();
    component.excluirModal.nativeElement.showModal = () => {};
    component.excluirModal.nativeElement.close = () => {};
    component.abrirExcluir(ingrediente);
    http.expectNone({ method: 'DELETE', url: `${url}/2` });
    component.excluir();
    http.expectOne({ method: 'DELETE', url: `${url}/2` }).flush(null);
    http.expectOne((req) => req.url === url).flush([]);
    http.verify();
  });

  it('ignora respostas antigas ao trocar o lanche', async () => {
    const { component, http } = await preparar();
    component.abrir(lanche);
    const antiga = http.expectOne((req) => req.params.get('lancheId') === '1');
    component.abrir({ ...lanche, id: 3 });
    const nova = http.expectOne((req) => req.params.get('lancheId') === '3');
    nova.flush([{ ...ingrediente, id: 4, ingredientes: 'Tomate' }]);
    antiga.flush([ingrediente]);
    expect(component.ingredientes[0].ingredientes).toBe('Tomate');
    http.verify();
  });
});