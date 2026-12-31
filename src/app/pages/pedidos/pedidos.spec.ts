import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PedidosComponent } from './pedidos';

describe('Pedidos', () => {
  const url = 'http://localhost:8080';
  async function preparar() {
    await TestBed.configureTestingModule({
      imports: [PedidosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(PedidosComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(url + '/pedidos').flush([]);
    const component = fixture.componentInstance;
    component.modalCadastro.nativeElement.showModal = () => {};
    component.modalCadastro.nativeElement.close = () => {};
    return { component, fixture, http };
  }

  it('envia pedido sem cliente com produtos independentes e adicionais', async () => {
    const { component, http } = await preparar();
    component.abrirCadastro();
    http.expectOne(url + '/lanches').flush([{ id: 4, nome: 'Lanche' }]);
    http.expectOne(url + '/bebidas').flush([{ id: 5, nome: 'Bebida' }]);
    component.formItem.patchValue({ produtoId: 4, quantidade: 2 });
    const adicionais = http.expectOne((req) => req.url === url + '/adicionais' && req.params.get('lancheId') === '4');
    adicionais.flush([{ id: 1, nome: 'Queijo', preco: 2 }]);
    component.selecionarAdicional(1, true);
    component.adicionarItem();
    component.formItem.patchValue({ tipo: 'bebida' });
    component.formItem.patchValue({ produtoId: 5, quantidade: 1 });
    component.adicionarItem();
    component.salvarPedido();
    const request = http.expectOne({ method: 'POST', url: url + '/pedidos' });
    expect(request.request.body).toEqual({
      cliente: null,
      itens: [
        { lanche: { id: 4 }, quantidade: 2, adicionais: [1] },
        { bebida: { id: 5 }, quantidade: 1, adicionais: [] },
      ],
    });
    request.flush({ id: 10 });
    http.expectOne(url + '/pedidos').flush([]);
    http.verify();
  });

  it('finaliza e atualiza a lista', async () => {
    const { component, http } = await preparar();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.finalizarPedido({ id: 10, cliente: null, dataPedido: '', finalizado: false });
    http.expectOne({ method: 'PATCH', url: url + '/pedidos/10/finalizar' }).flush({ id: 10, finalizado: true });
    http.expectOne(url + '/pedidos').flush([]);
    confirmar.mockRestore();
    http.verify();
  });
});
