import { CurrencyPipe, DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { concat, finalize, forkJoin, Observable, tap, toArray } from 'rxjs';
import { ItemPedidosService } from '../../services/itempedidos';
import { Lanches } from '../../interfaces/lanches';
import { Bebidas } from '../../interfaces/bebidas';
import { Adicionais } from '../../interfaces/adicionais';
import { ItemPedidoRequest } from '../../interfaces/itempedidos';
import { Pedidos, PedidoRequest, PedidosResumo } from '../../interfaces/pedidos';
import { LanchesService } from '../../services/lanches';
import { BebidasService } from '../../services/bebidas';
import { AdicionaisService } from '../../services/adicionais';
import { PedidosService } from '../../services/pedidos';

registerLocaleData(localePt, 'pt-BR');

interface ItemCarrinho {
  id?: number;
  tipo: 'lanche' | 'bebida';
  produtoId: number;
  nome: string;
  quantidade: number;
  adicionais: number[];
  nomesAdicionais: string[];
}

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss',
})
export class PedidosComponent implements OnInit {
  pedidos: Pedidos[] = [];
  resumo: PedidosResumo | null = null;
  lanches: Lanches[] = [];
  bebidas: Bebidas[] = [];
  adicionais: Adicionais[] = [];
  carrinho: ItemCarrinho[] = [];
  formPedido: FormGroup;
  formItem: FormGroup;
  pedidoEditando: number | null = null;
  edicaoCarregada = false;
  carregando = false;
  carregandoResumo = false;
  carregandoProdutos = false;
  carregandoAdicionais = false;
  erroLista = false;
  erroResumo = false;
  erroProdutos = false;
  erroAdicionais = false;
  operando = false;
  resultadoIncerto = false;
  erroOperacao = '';
  mensagem = '';
  itemEditando: number | null = null;
  private itensOriginais: number[] = [];
  private consultaAdicionais = 0;

  @ViewChild('modalCadastro') modalCadastro!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalResumo') modalResumo!: ElementRef<HTMLDialogElement>;

  constructor(
    private service: PedidosService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private lanchesService: LanchesService,
    private bebidasService: BebidasService,
    private adicionaisService: AdicionaisService,
    private itensService: ItemPedidosService,
  ) {
    this.formPedido = this.fb.group({ clienteId: [null, Validators.min(1)] });
    this.formItem = this.fb.group({
      tipo: ['lanche', Validators.required],
      produtoId: [null, Validators.required],
      quantidade: [1, [Validators.required, Validators.min(1)]],
    });
    this.formItem.get('tipo')?.valueChanges.subscribe(() => {
      this.formItem.patchValue({ produtoId: null }, { emitEvent: false });
      this.limparAdicionais();
    });
    this.formItem.get('produtoId')?.valueChanges.subscribe((id: number | null) => {
      this.selecionados = [];
      this.carregarAdicionais(id);
    });
  }

  ngOnInit(): void {
    this.carregarPedidos();
  }

  carregarPedidos(): void {
    this.carregando = true;
    this.erroLista = false;
    this.service.getPedidos().pipe(finalize(() => {
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.pedidos = dados),
      error: () => (this.erroLista = true),
    });
  }

  abrirResumo(id: number): void {
    this.resumo = null;
    this.modalResumo.nativeElement.showModal();
    this.carregarResumo(id);
  }

  carregarResumo(id: number): void {
    this.carregandoResumo = true;
    this.erroResumo = false;
    this.service.getPedidoResumo(id).pipe(finalize(() => {
      this.carregandoResumo = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.resumo = dados),
      error: () => (this.erroResumo = true),
    });
  }

  fecharResumo(): void {
    this.modalResumo.nativeElement.close();
  }

  abrirCadastro(pedido?: Pedidos): void {
    if (pedido?.finalizado) return;
    this.resultadoIncerto = false;
    this.pedidoEditando = pedido?.id ?? null;
    this.edicaoCarregada = !pedido;
    this.formPedido.reset({ clienteId: pedido?.cliente?.id ?? null });
    this.carrinho = [];
    this.itensOriginais = [];
    this.limparItem();
    this.erroOperacao = '';
    this.mensagem = '';
    this.modalCadastro.nativeElement.showModal();
    this.carregarProdutos();
    if (pedido) {
      this.carregandoResumo = true;
      this.service.getPedidoResumo(pedido.id).pipe(finalize(() => {
        this.carregandoResumo = false;
        this.cdr.markForCheck();
      })).subscribe({
        next: (resumo) => {
          this.edicaoCarregada = true;
          this.itensOriginais = resumo.itens.map((item) => item.id);
          this.carrinho = resumo.itens.map((item) => ({
            id: item.id,
            tipo: item.lanche ? 'lanche' : 'bebida',
            produtoId: (item.lanche ?? item.bebida)!.id,
            nome: (item.lanche ?? item.bebida)!.nome,
            quantidade: item.quantidade,
            adicionais: item.adicionais.map((a) => a.id),
            nomesAdicionais: item.adicionais.map((a) => a.nome),
          }));
        },
        error: () => (this.erroOperacao = 'Não foi possível carregar o pedido para edição. Feche e tente novamente.'),
      });
    }
  }

  carregarProdutos(): void {
    this.carregandoProdutos = true;
    this.erroProdutos = false;
    forkJoin({ lanches: this.lanchesService.getLanches(), bebidas: this.bebidasService.getBebidas() })
      .pipe(finalize(() => { this.carregandoProdutos = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: (dados) => { this.lanches = dados.lanches; this.bebidas = dados.bebidas; },
        error: () => (this.erroProdutos = true),
      });
  }

  limparAdicionais(): void {
    this.consultaAdicionais++;
    this.adicionais = [];
    this.erroAdicionais = false;
    this.carregandoAdicionais = false;
  }

  carregarAdicionais(id: number | null): void {
    this.limparAdicionais();
    if (!id || this.formItem.value.tipo !== 'lanche') return;
    const consulta = this.consultaAdicionais;
    this.carregandoAdicionais = true;
    this.adicionaisService.getAdicionais(id).pipe(finalize(() => {
      if (consulta === this.consultaAdicionais) this.carregandoAdicionais = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => { if (consulta === this.consultaAdicionais) this.adicionais = dados; },
      error: () => { if (consulta === this.consultaAdicionais) this.erroAdicionais = true; },
    });
  }

  selecionarAdicional(id: number, selecionado: boolean): void {
    if (selecionado && !this.selecionados.includes(id)) this.selecionados.push(id);
    if (!selecionado) this.selecionados = this.selecionados.filter((a) => a !== id);
  }

  selecionados: number[] = [];

  limparItem(): void {
    this.itemEditando = null;
    this.selecionados = [];
    this.formItem.reset({ tipo: 'lanche', produtoId: null, quantidade: 1 }, { emitEvent: false });
    this.limparAdicionais();
  }

  editarItem(indice: number): void {
    const item = this.carrinho[indice];
    this.itemEditando = indice;
    this.formItem.reset({ tipo: item.tipo, produtoId: item.produtoId, quantidade: item.quantidade }, { emitEvent: false });
    this.selecionados = [...item.adicionais];
    this.carregarAdicionais(item.tipo === 'lanche' ? item.produtoId : null);
  }

  adicionarItem(): void {
    if (this.formItem.invalid || this.carregandoAdicionais || this.erroAdicionais) return;
    const { tipo, produtoId, quantidade } = this.formItem.value;
    if (!Number.isInteger(quantidade) || quantidade < 1) return;
    const produto = (tipo === 'lanche' ? this.lanches : this.bebidas).find((p) => p.id === produtoId);
    if (!produto) return;
    const item: ItemCarrinho = {
      tipo, produtoId, nome: produto.nome, quantidade,
      adicionais: tipo === 'lanche' ? [...this.selecionados] : [],
      nomesAdicionais: this.adicionais.filter((a) => this.selecionados.includes(a.id)).map((a) => a.nome),
    };
    if (this.itemEditando === null) this.carrinho.push(item);
    else {
      item.id = this.carrinho[this.itemEditando].id;
      this.carrinho[this.itemEditando] = item;
    }
    this.limparItem();
  }

  removerItem(indice: number): void {
    this.carrinho.splice(indice, 1);
    this.limparItem();
  }

  salvarPedido(): void {
    if (this.resultadoIncerto || !this.edicaoCarregada || this.operando || this.carregandoResumo || this.carregandoProdutos || this.erroProdutos ||
        this.formPedido.invalid || this.carrinho.length === 0 || this.itemEditando !== null) return;
    const clienteId = this.formPedido.value.clienteId as number | null;
    if (clienteId !== null && !Number.isInteger(clienteId)) return;
    const itens: ItemPedidoRequest[] = this.carrinho.map((item) => ({
      [item.tipo]: { id: item.produtoId },
      quantidade: item.quantidade,
      adicionais: item.adicionais,
    }));
    const dados: PedidoRequest = { cliente: clienteId === null ? null : { id: clienteId }, itens };
    let requisicao: Observable<unknown>;
    if (this.pedidoEditando === null) {
      requisicao = this.service.cadastrarPedido(dados);
    } else {
      const id = this.pedidoEditando;
      const operacoes: Observable<unknown>[] = [
        this.service.editarPedido(id, { cliente: dados.cliente }),
      ];
      this.carrinho.forEach((item, indice) => {
        const entrada = { ...itens[indice], pedido: { id } };
        operacoes.push(item.id === undefined
          ? this.itensService.cadastrarItemPedido(entrada)
          : this.itensService.editarItemPedido(item.id, entrada));
      });
      this.itensOriginais.filter((original) => !this.carrinho.some((item) => item.id === original))
        .forEach((original) => operacoes.push(this.itensService.deletarItemPedido(original)));
      requisicao = concat(...operacoes).pipe(toArray(), tap({ error: () => { this.resultadoIncerto = true; } }));
    }
    this.executar(requisicao, () => {
      this.modalCadastro.nativeElement.close();
      this.mensagem = 'Pedido salvo com sucesso.';
      this.carregarPedidos();
    });
  }

  executar(requisicao: Observable<unknown>, sucesso: () => void): void {
    if (this.operando) return;
    this.operando = true;
    this.erroOperacao = '';
    requisicao.pipe(finalize(() => { this.operando = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: sucesso,
        error: (erro: { status: number }) => {
          if (erro.status === 0 || erro.status >= 500) this.resultadoIncerto = true;
          this.erroOperacao = erro.status === 409 ? 'Conflito nos dados do pedido. Confira os dados e o estado do pedido.'
            : erro.status === 404 ? 'Pedido ou produto não encontrado.'
            : erro.status === 400 ? 'Confira os dados informados.'
            : 'Falha de comunicação. Confira o pedido no servidor antes de tentar novamente.';
        },
      });
  }

  excluirPedido(pedido: Pedidos): void {
    if (pedido.finalizado || this.operando || !confirm(`Excluir o pedido #${pedido.id}?`)) return;
    this.executar(this.service.deletarPedido(pedido.id), () => {
      this.mensagem = 'Pedido excluído.';
      this.carregarPedidos();
    });
  }

  finalizarPedido(pedido: Pedidos): void {
    if (pedido.finalizado || this.operando || !confirm(`Finalizar o pedido #${pedido.id}?`)) return;
    this.executar(this.service.finalizarPedido(pedido.id), () => {
      this.mensagem = 'Pedido finalizado.';
      this.carregarPedidos();
    });
  }

  fecharCadastro(): void {
    if (!this.operando && !this.carregandoResumo) this.modalCadastro.nativeElement.close();
  }
}
