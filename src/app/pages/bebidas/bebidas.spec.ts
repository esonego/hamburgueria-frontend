import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BebidasComponent } from './bebidas';

describe('Bebidas', () => {
  const url = 'http://localhost:8080/bebidas';
  const bebida = { id: 1, nome: 'Bebida teste', precoVenda: 8, precoCusto: 4 };

  async function preparar() {
    await TestBed.configureTestingModule({
      imports: [BebidasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(BebidasComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url }).flush([bebida]);
    fixture.detectChanges();
    return { fixture, http, component: fixture.componentInstance };
  }

  it('consulta e apresenta as bebidas', async () => {
    const { fixture, http } = await preparar();
    expect(fixture.nativeElement.textContent).toContain('Bebida teste');
    expect(fixture.nativeElement.textContent).toContain('8,00');
    http.verify();
  });

  it('cadastra e atualiza a lista', async () => {
    const { component, http } = await preparar();
    component.modalBebida.nativeElement.close = () => {};
    component.formBebida.setValue({ nome: 'Bebida nova', precoVenda: 8, precoCusto: 4 });
    component.salvarBebida();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body.nome).toBe('Bebida nova');
    request.flush(bebida);
    http.expectOne({ method: 'GET', url }).flush([bebida]);
    http.verify();
  });

  it('edita a bebida selecionada', async () => {
    const { component, http } = await preparar();
    component.modalBebida.nativeElement.showModal = () => {};
    component.modalBebida.nativeElement.close = () => {};
    component.abrirModal(bebida);
    expect(component.formBebida.value.nome).toBe(bebida.nome);
    component.salvarBebida();
    http.expectOne({ method: 'PUT', url: `${url}/1` }).flush(bebida);
    http.expectOne({ method: 'GET', url }).flush([bebida]);
    http.verify();
  });

  it('exclui somente após confirmar', async () => {
    const { component, http } = await preparar();
    component.modalExcluir.nativeElement.showModal = () => {};
    component.modalExcluir.nativeElement.close = () => {};
    component.abrirExcluir(bebida);
    http.expectNone({ method: 'DELETE', url: `${url}/1` });
    component.fecharExcluir();
    http.expectNone({ method: 'DELETE', url: `${url}/1` });
    component.excluirBebida();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
    http.expectOne({ method: 'GET', url }).flush([]);
    http.verify();
  });
});
