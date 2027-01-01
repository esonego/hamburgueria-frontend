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

  it('mostra pedido finalizado sem ações de alteração', async () => {
    const { fixture, http } = await preparar();
    fixture.componentInstance.carregarPedidos();
    http.expectOne(url + '/pedidos').flush([{
      id: 8, cliente: null, dataPedido: '2026-12-30T12:00:00Z', finalizado: true,
    }]);
    fixture.detectChanges();
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Finalizado');
    expect(texto).toContain('Sem cliente');
    expect(texto).not.toContain('Finalizar');
    http.verify();
  });

  it('preserva os itens ao editar e envia a lista completa', async () => {
    const { component, http } = await preparar();
    component.abrirCadastro({ id: 8, cliente: null, dataPedido: '', finalizado: false });
    http.expectOne(url + '/lanches').flush([{ id: 4, nome: 'Lanche' }]);
    http.expectOne(url + '/bebidas').flush([]);
    http.expectOne(url + '/pedidos/8/resumo').flush({
      pedido: { id: 8 }, itens: [{
        id: 2, lanche: { id: 4, nome: 'Lanche' }, bebida: null,
        quantidade: 2, adicionais: [{ id: 1, nome: 'Queijo' }],
      }], totalPedido: 44,
    });
    component.salvarPedido();
    const request = http.expectOne({ method: 'PUT', url: url + '/pedidos/8' });
    expect(request.request.body).toEqual({ cliente: null });
    request.flush({ id: 8 });
    const item = http.expectOne({ method: 'PUT', url: url + '/itemPedidos/2' });
    expect(item.request.body).toEqual({ pedido: { id: 8 }, lanche: { id: 4 }, quantidade: 2, adicionais: [1] });
    item.flush({ id: 2 });
    http.expectOne(url + '/pedidos').flush([]);
    http.verify();
  });

  it('não exclui quando a confirmação é cancelada', async () => {
    const { component, http } = await preparar();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.excluirPedido({ id: 8, cliente: null, dataPedido: '', finalizado: false });
    http.expectNone({ method: 'DELETE', url: url + '/pedidos/8' });
    confirmar.mockRestore();
    http.verify();
  });

  it('informa conflito da API ao salvar um pedido', async () => {
    const { component, http } = await preparar();
    component.abrirCadastro();
    http.expectOne(url + '/lanches').flush([{ id: 4, nome: 'Lanche' }]);
    http.expectOne(url + '/bebidas').flush([]);
    component.formItem.patchValue({ produtoId: 4 });
    const adicionais = http.expectOne((req) => req.url === url + '/adicionais');
    adicionais.flush([]);
    component.adicionarItem();
    component.salvarPedido();
    http.expectOne({ method: 'POST', url: url + '/pedidos' })
      .flush(null, { status: 409, statusText: 'Conflito' });
    expect(component.erroOperacao).toContain('Conflito nos dados do pedido');
    http.verify();
  });
});
