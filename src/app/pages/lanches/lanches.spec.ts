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
    component.salvarProduto();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body.nome).toBe('Lanche teste');
    request.flush(null, { status: 500, statusText: 'Erro' });
    expect(component.erroSalvar).toBe(true);
    expect(component.salvando).toBe(false);
    expect(component.formLanche.value.nome).toBe(' Lanche teste ');
  });

  const lanche = {
    id: 1, nome: 'Lanche teste', precoVenda: 20, precoCusto: 10,
    lucroUnitario: 10, margemPercentual: 50,
  };

  function prepararDialogo(seletor: string): HTMLDialogElement {
    const dialogo = fixture.nativeElement.querySelector(seletor) as HTMLDialogElement;
    dialogo.showModal = () => dialogo.setAttribute('open', '');
    dialogo.close = () => {
      dialogo.removeAttribute('open');
      dialogo.dispatchEvent(new Event('close'));
    };
    return dialogo;
  }

  it('preenche o modal, envia PUT e recarrega a lista após editar', () => {
    http.expectOne(url).flush([lanche]);
    fixture.detectChanges();
    const dialogo = prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    const botao = fixture.nativeElement.querySelector('[aria-label="Editar Lanche teste"]');
    botao.click();
    fixture.detectChanges();
    expect(dialogo.open).toBe(true);
    expect(component.formLanche.value).toEqual({
      nome: lanche.nome, precoVenda: 20, precoCusto: 10,
    });
    component.formLanche.patchValue({ nome: 'Lanche atualizado' });
    component.salvarProduto();
    const request = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(request.request.body.nome).toBe('Lanche atualizado');
    request.flush({ ...lanche, nome: 'Lanche atualizado' });
    expect(dialogo.open).toBe(false);
    http.expectOne({ method: 'GET', url }).flush([{ ...lanche, nome: 'Lanche atualizado' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Lanche atualizado');
    expect(fixture.nativeElement.textContent).toContain('Lanche atualizado com sucesso');
  });

  it('cancela a exclusão sem enviar DELETE', () => {
    http.expectOne(url).flush([lanche]);
    fixture.detectChanges();
    const dialogo = prepararDialogo('dialog[aria-labelledby="titulo-excluir"]');
    fixture.nativeElement.querySelector('[aria-label="Excluir Lanche teste"]').click();
    fixture.detectChanges();
    expect(dialogo.textContent).toContain('Lanche teste');
    component.fecharModalExcluir();
    expect(dialogo.open).toBe(false);
    http.expectNone({ method: 'DELETE', url: `${url}/1` });
  });

  it('exclui somente após confirmar e recarrega a lista', () => {
    http.expectOne(url).flush([lanche]);
    fixture.detectChanges();
    const dialogo = prepararDialogo('dialog[aria-labelledby="titulo-excluir"]');
    fixture.nativeElement.querySelector('[aria-label="Excluir Lanche teste"]').click();
    http.expectNone({ method: 'DELETE', url: `${url}/1` });
    component.excluirProduto();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush(null);
    expect(dialogo.open).toBe(false);
    http.expectOne({ method: 'GET', url }).flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Lanche excluído com sucesso');
    expect(fixture.nativeElement.textContent).toContain('Nenhum lanche cadastrado');
  });

  it('mantém a confirmação aberta quando a exclusão falha', () => {
    http.expectOne(url).flush([lanche]);
    const dialogo = prepararDialogo('dialog[aria-labelledby="titulo-excluir"]');
    component.abrirModalExcluir(lanche);
    component.excluirProduto();
    http.expectOne({ method: 'DELETE', url: `${url}/1` })
      .flush(null, { status: 500, statusText: 'Erro' });
    expect(dialogo.open).toBe(true);
    expect(component.erroExcluir).toBe(true);
  });
});