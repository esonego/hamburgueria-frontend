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
    http.expectOne('http://localhost:8080/bebidas').flush([]);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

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
    expect(fixture.nativeElement.textContent).toContain('Nenhum produto cadastrado');
  });

  it('envia o cadastro e mantém o formulário em caso de erro', () => {
    http.expectOne(url).flush([]);
    component.formLanche.setValue({ nome: ' Lanche teste ', precoVenda: 20, precoCusto: 10 });
    component.salvarProduto();
    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body.nome).toBe('Lanche teste');
    request.flush(null, { status: 500, statusText: 'Erro' });
    http.expectOne(url).flush([]);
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

  const bebida = { id: 1, nome: 'Suco teste', precoVenda: 8, precoCusto: 3 };
  const bebidasUrl = 'http://localhost:8080/bebidas';

  it('cadastra bebida pelo tipo selecionado e atualiza a listagem', () => {
    http.expectOne(url).flush([lanche]);
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    component.abrirModalProdutos();
    component.mudarTipo('bebida');
    component.formLanche.setValue({ nome: bebida.nome, precoVenda: 8, precoCusto: 3 });
    component.salvarProduto();
    const request = http.expectOne({ method: 'POST', url: bebidasUrl });
    expect(request.request.body).toEqual({ nome: bebida.nome, precoVenda: 8, precoCusto: 3 });
    request.flush(bebida);
    http.expectOne(bebidasUrl).flush([bebida]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Suco teste');
    expect(fixture.nativeElement.textContent).toContain('Lanche teste');
  });

  it('edita e exclui bebida pelo endpoint correspondente', () => {
    http.expectOne(url).flush([lanche]);
    component.bebidas = [bebida];
    fixture.detectChanges();
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    prepararDialogo('dialog[aria-labelledby="titulo-excluir"]');
    component.abrirModalBebida(bebida);
    expect(component.formLanche.value.nome).toBe(bebida.nome);
    component.formLanche.patchValue({ nome: 'Suco atualizado' });
    component.salvarProduto();
    http.expectOne({ method: 'PUT', url: `${bebidasUrl}/1` }).flush({ ...bebida, nome: 'Suco atualizado' });
    http.expectOne(bebidasUrl).flush([bebida]);
    component.abrirModalExcluirBebida(bebida);
    component.fecharModalExcluir();
    http.expectNone({ method: 'DELETE', url: `${bebidasUrl}/1` });
    component.abrirModalExcluirBebida(bebida);
    component.excluirProduto();
    http.expectOne({ method: 'DELETE', url: `${bebidasUrl}/1` }).flush(null);
    http.expectOne(bebidasUrl).flush([]);
  });

  it('cadastra os ingredientes após receber o id do lanche', () => {
    http.expectOne(url).flush([]);
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    component.abrirModalProdutos();
    component.formLanche.setValue({ nome: 'Lanche teste', precoVenda: 20, precoCusto: 10 });
    component.ingredientes = [{ texto: ' pão ' }, { texto: 'carne' }];
    component.salvarProduto();
    http.expectOne({ method: 'POST', url }).flush(lanche);
    const ingredienteUrl = 'http://localhost:8080/ingredientes';
    const primeiro = http.expectOne({ method: 'POST', url: ingredienteUrl });
    expect(primeiro.request.body).toEqual({ lanche: { id: 1 }, ingredientes: 'pão' });
    primeiro.flush({ id: 2, ingredientes: 'pão' });
    http.expectOne({ method: 'POST', url: ingredienteUrl }).flush({ id: 3, ingredientes: 'carne' });
    http.expectOne(url).flush([lanche]);
    expect(component.mensagem).toContain('cadastrado');
  });

  it('carrega e atualiza os ingredientes na edição', () => {
    http.expectOne(url).flush([lanche]);
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    component.abrirModalProdutos(lanche);
    http.expectOne('http://localhost:8080/ingredientes?lancheId=1')
      .flush([{ id: 2, lanche, ingredientes: 'pão' }]);
    expect(component.ingredientes).toEqual([{ id: 2, texto: 'pão' }]);
    component.ingredientes[0].texto = 'pão integral';
    component.salvarProduto();
    http.expectOne({ method: 'PUT', url: `${url}/1` }).flush(lanche);
    const request = http.expectOne({ method: 'PUT', url: 'http://localhost:8080/ingredientes/2' });
    expect(request.request.body).toEqual({ lanche: { id: 1 }, ingredientes: 'pão integral' });
    request.flush({ id: 2, ingredientes: 'pão integral' });
    http.expectOne(url).flush([lanche]);
  });

  it('não duplica o lanche ou os ingredientes já salvos ao tentar novamente', () => {
    http.expectOne(url).flush([]);
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    component.abrirModalProdutos();
    component.formLanche.setValue({ nome: lanche.nome, precoVenda: 20, precoCusto: 10 });
    component.ingredientes = [{ texto: 'pão' }, { texto: 'carne' }];
    component.salvarProduto();
    http.expectOne({ method: 'POST', url }).flush(lanche);
    const ingredientesUrl = 'http://localhost:8080/ingredientes';
    http.expectOne({ method: 'POST', url: ingredientesUrl }).flush({ id: 2, ingredientes: 'pão', lanche });
    http.expectOne({ method: 'POST', url: ingredientesUrl }).flush(null, { status: 400, statusText: 'Erro' });
    http.expectOne(url).flush([lanche]);
    expect(component.lancheSalvoId).toBe(lanche.id);
    expect(component.resultadoIncerto).toBe(false);
    component.salvarProduto();
    http.expectOne({ method: 'PUT', url: url + '/1' }).flush(lanche);
    const restante = http.expectOne({ method: 'POST', url: ingredientesUrl });
    expect(restante.request.body.ingredientes).toBe('carne');
    restante.flush({ id: 3, ingredientes: 'carne', lanche });
    http.expectOne(url).flush([lanche]);
    expect(component.mensagem).toContain('cadastrado');
  });

  it('bloqueia nova tentativa quando o resultado da gravação é incerto', () => {
    http.expectOne(url).flush([]);
    prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    component.abrirModalProdutos();
    component.formLanche.setValue({ nome: lanche.nome, precoVenda: 20, precoCusto: 10 });
    component.salvarProduto();
    http.expectOne({ method: 'POST', url }).flush(null, { status: 500, statusText: 'Erro' });
    http.expectOne(url).flush([lanche]);
    expect(component.resultadoIncerto).toBe(true);
    component.salvarProduto();
    http.expectNone({ method: 'POST', url });
  });

  it('preenche o modal, envia PUT e recarrega a lista após editar', () => {
    http.expectOne(url).flush([lanche]);
    fixture.detectChanges();
    const dialogo = prepararDialogo('dialog[aria-labelledby="titulo-modal"]');
    const botao = fixture.nativeElement.querySelector('[aria-label="Editar Lanche teste"]');
    botao.click();
    http.expectOne('http://localhost:8080/ingredientes?lancheId=1').flush([]);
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
    expect(fixture.nativeElement.textContent).toContain('Nenhum produto cadastrado');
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
