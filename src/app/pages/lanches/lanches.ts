import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { IngredientesComponent } from '../ingredientes/ingredientes';
import { LanchesService } from '../../services/lanches';
import { Lanches, NovoLanche } from '../../interfaces/lanches';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-lanches',
  imports: [ReactiveFormsModule, CurrencyPipe, IngredientesComponent],
  templateUrl: './lanches.html',
  styleUrl: './lanches.scss',
})
export class LanchesComponent implements OnInit {
  lanches: Lanches[] = [];
  formLanche: FormGroup;
  carregando = false;
  erroLista = false;
  salvando = false;
  erroSalvar = false;
  excluindo = false;
  erroExcluir = false;
  lancheEditando: number | null = null;
  lancheExcluir: Lanches | null = null;
  mensagem = '';

  @ViewChild('modalProdutos') modalProdutos!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalExcluir') modalExcluir!: ElementRef<HTMLDialogElement>;

  constructor(
    private lanchesService: LanchesService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    this.formLanche = this.fb.group({
      nome: ['', [Validators.required, Validators.pattern(/\S/)]],
      precoVenda: [null, [Validators.required, Validators.min(0)]],
      precoCusto: [null, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.carregarLanches();
  }

  carregarLanches(): void {
    this.carregando = true;
    this.erroLista = false;

    this.lanchesService.getLanches().pipe(
      finalize(() => {
        this.carregando = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: (dados) => (this.lanches = dados),
      error: () => (this.erroLista = true),
    });
  }

  abrirModalProdutos(lanche?: Lanches): void {
    this.lancheEditando = lanche?.id ?? null;
    this.erroSalvar = false;
    this.formLanche.reset(lanche ? {
      nome: lanche.nome,
      precoVenda: lanche.precoVenda,
      precoCusto: lanche.precoCusto,
    } : { nome: '', precoVenda: null, precoCusto: null });
    this.modalProdutos.nativeElement.showModal();
  }

  fecharModalProdutos(): void {
    if (this.salvando) return;
    this.modalProdutos.nativeElement.close();
  }

  fecharModalAoClicarFora(event: MouseEvent): void {
    if (event.target === this.modalProdutos.nativeElement) {
      this.fecharModalProdutos();
    }
  }

  limparModal(): void {
    this.formLanche.reset();
    this.lancheEditando = null;
    this.erroSalvar = false;
  }

  salvarProduto(): void {
    if (this.formLanche.invalid || this.salvando) return;

    const valores: NovoLanche = this.formLanche.value;
    const lanche = { ...valores, nome: valores.nome.trim() };
    const id = this.lancheEditando;
    this.salvando = true;
    this.erroSalvar = false;
    this.mensagem = '';

    const requisicao = id === null
      ? this.lanchesService.cadastrarLanche(lanche)
      : this.lanchesService.editarLanche(id, lanche);

    requisicao.pipe(
      finalize(() => {
        this.salvando = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.mensagem = id === null ? 'Lanche cadastrado com sucesso.' : 'Lanche atualizado com sucesso.';
        this.modalProdutos.nativeElement.close();
        this.carregarLanches();
      },
      error: () => (this.erroSalvar = true),
    });
  }

  abrirModalExcluir(lanche: Lanches): void {
    this.lancheExcluir = lanche;
    this.erroExcluir = false;
    this.modalExcluir.nativeElement.showModal();
  }

  fecharModalExcluir(): void {
    if (this.excluindo) return;
    this.modalExcluir.nativeElement.close();
  }

  limparExclusao(): void {
    this.lancheExcluir = null;
    this.erroExcluir = false;
  }

  excluirProduto(): void {
    if (!this.lancheExcluir || this.excluindo) return;

    this.excluindo = true;
    this.erroExcluir = false;
    this.mensagem = '';

    this.lanchesService.deletarLanche(this.lancheExcluir.id).pipe(
      finalize(() => {
        this.excluindo = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.mensagem = 'Lanche excluído com sucesso.';
        this.modalExcluir.nativeElement.close();
        this.carregarLanches();
      },
      error: () => (this.erroExcluir = true),
    });
  }
}
