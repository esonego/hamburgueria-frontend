import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PedidosComponent } from './pedidos';

describe('Pedidos', () => {
  it('consulta a lista e o resumo do pedido', async () => {
    await TestBed.configureTestingModule({
      imports: [PedidosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(PedidosComponent);
    const http = TestBed.inject(HttpTestingController);
    const pedido = { id: 1, cliente: { nome: 'Ana', sobrenome: 'Teste' }, dataPedido: '2026-12-30T12:00:00Z' };
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: 'http://localhost:8080/pedidos' }).flush([pedido]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ana Teste');
    const component = fixture.componentInstance;
    component.modalResumo.nativeElement.showModal = () => {};
    component.abrirResumo(1);
    http.expectOne({ method: 'GET', url: 'http://localhost:8080/pedidos/1/resumo' })
      .flush({ pedido, itens: [], totalAtual: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Total atual');
    http.verify();
  });
  it('cria o pedido e adiciona itens sem repetir o pedido após falha', async () => {
    await TestBed.configureTestingModule({
      imports: [PedidosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(PedidosComponent);
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('http://localhost:8080/pedidos').flush([]);
    component.modalCadastro.nativeElement.showModal = () => {};
    component.abrirCadastro();
    http.expectOne('http://localhost:8080/lanches').flush([{ id: 2, nome: 'Lanche', precoVenda: 20 }]);
    http.expectOne('http://localhost:8080/bebidas').flush([{ id: 3, nome: 'Bebida', precoVenda: 8 }]);
    component.formPedido.setValue({ clienteId: 5 });
    component.criarPedido();
    const cadastro = http.expectOne({ method: 'POST', url: 'http://localhost:8080/pedidos' });
    expect(cadastro.request.body).toEqual({ cliente: { id: 5 } });
    cadastro.flush({ id: 10 });
    http.expectOne('http://localhost:8080/pedidos').flush([]);
    component.formItem.setValue({ lancheId: 2, bebidaId: 3 });
    component.adicionarItem();
    http.expectOne({ method: 'POST', url: 'http://localhost:8080/itemPedidos' })
      .flush(null, { status: 500, statusText: 'Erro' });
    expect(component.pedidoAtual).toBe(10);
    expect(component.erroOperacao).toBe(true);
    component.adicionarItem();
    const item = http.expectOne({ method: 'POST', url: 'http://localhost:8080/itemPedidos' });
    expect(item.request.body).toEqual({ pedido: { id: 10 }, lanche: { id: 2 }, bebida: { id: 3 } });
    item.flush({ id: 11 });
    http.expectNone({ method: 'POST', url: 'http://localhost:8080/pedidos' });
    http.verify();
  });
});
