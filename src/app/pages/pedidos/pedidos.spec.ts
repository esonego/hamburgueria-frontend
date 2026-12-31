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
});
