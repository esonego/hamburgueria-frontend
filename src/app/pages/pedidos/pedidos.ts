import { CurrencyPipe, DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { Lanches } from '../../interfaces/lanches';
import { Bebidas } from '../../interfaces/bebidas';
import { LanchesService } from '../../services/lanches';
import { BebidasService } from '../../services/bebidas';
import { ItemPedidosService } from '../../services/itempedidos';
import { Pedidos, PedidosResumo } from '../../interfaces/pedidos';
import { PedidosService } from '../../services/pedidos';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss',
})
export class PedidosComponent implements OnInit {
  pedidos: Pedidos[] = [];
  resumo: PedidosResumo | null = null;
  carregando = false;
  erroLista = false;
  carregandoResumo = false;
  erroResumo = false;
  lanches: Lanches[] = [];
  bebidas: Bebidas[] = [];
  formPedido: FormGroup;
  formItem: FormGroup;
  pedidoAtual: number | null = null;
  carregandoProdutos = false;
  erroProdutos = false;
  operando = false;
  erroOperacao = false;
  mensagem = '';
  @ViewChild('modalCadastro') modalCadastro!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalResumo') modalResumo!: ElementRef<HTMLDialogElement>;

  constructor(
    private service: PedidosService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private lanchesService: LanchesService,
    private bebidasService: BebidasService,
    private itensService: ItemPedidosService,
  ) {
    this.formPedido = this.fb.group({ clienteId: [null, [Validators.required, Validators.min(1)]] });
    this.formItem = this.fb.group({
      lancheId: [null, Validators.required],
      bebidaId: [null, Validators.required],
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
    this.erroResumo = false;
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

  abrirCadastro(id?: number): void {
    this.pedidoAtual = id ?? null;
    this.formPedido.reset();
    this.formItem.reset();
    this.erroOperacao = false;
    this.mensagem = '';
    this.modalCadastro.nativeElement.showModal();
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.carregandoProdutos = true;
    this.erroProdutos = false;
    forkJoin({
      lanches: this.lanchesService.getLanches(),
      bebidas: this.bebidasService.getBebidas(),
    }).pipe(finalize(() => {
      this.carregandoProdutos = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => {
        this.lanches = dados.lanches;
        this.bebidas = dados.bebidas;
      },
      error: () => (this.erroProdutos = true),
    });
  }

  criarPedido(): void {
    const clienteId = this.formPedido.value.clienteId as number;
    if (this.formPedido.invalid || !Number.isInteger(clienteId) || this.operando || this.pedidoAtual !== null) return;
    this.operando = true;
    this.erroOperacao = false;
    this.service.cadastrarPedido({ cliente: { id: clienteId } }).pipe(finalize(() => {
      this.operando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (pedido) => {
        this.pedidoAtual = pedido.id;
        this.mensagem = 'Pedido criado. Adicione os itens.';
        this.carregarPedidos();
      },
      error: () => (this.erroOperacao = true),
    });
  }

  adicionarItem(): void {
    if (this.pedidoAtual === null || this.formItem.invalid || this.operando) return;
    const { lancheId, bebidaId } = this.formItem.value;
    this.operando = true;
    this.erroOperacao = false;
    this.itensService.cadastrarItemPedido({
      pedido: { id: this.pedidoAtual },
      lanche: { id: lancheId },
      bebida: { id: bebidaId },
    }).pipe(finalize(() => {
      this.operando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = 'Item adicionado com sucesso.';
        this.formItem.reset();
      },
      error: () => (this.erroOperacao = true),
    });
  }

  fecharCadastro(): void {
    if (!this.operando) {
      this.modalCadastro.nativeElement.close();
      this.carregarPedidos();
    }
  }
}
