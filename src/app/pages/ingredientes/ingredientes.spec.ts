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
});
