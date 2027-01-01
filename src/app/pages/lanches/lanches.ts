import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { concat, finalize, of, switchMap, tap, toArray, Observable } from 'rxjs';
import { IngredientesService } from '../../services/ingredientes';
import { Ingredientes } from '../../interfaces/ingredientes';
import { LanchesService } from '../../services/lanches';
import { Lanches, NovoLanche } from '../../interfaces/lanches';
import { Bebidas } from '../../interfaces/bebidas';
import { BebidasService } from '../../services/bebidas';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-lanches',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './lanches.html',
  styleUrl: './lanches.scss',
})
export class LanchesComponent implements OnInit {
  lanches: Lanches[] = [];
  bebidas: Bebidas[] = [];
  tipoProduto: 'lanche' | 'bebida' = 'lanche';
  tipoExcluir: 'lanche' | 'bebida' = 'lanche';
  carregandoBebidas = false;
  erroBebidas = false;
  formLanche: FormGroup;
  carregando = false;
  erroLista = false;
  salvando = false;
  erroSalvar = false;
  excluindo = false;
  erroExcluir = false;
  lancheEditando: number | null = null;
  lancheExcluir: Pick<Lanches, 'id' | 'nome'> | null = null;
  mensagem = '';
  ingredientes: { id?: number; texto: string }[] = [];
  ingredientesOriginais: Ingredientes[] = [];
  carregandoIngredientes = false;
  erroIngredientes = false;
  lancheSalvoId: number | null = null;
  resultadoIncerto = false;
  private consultaIngredientes = 0;

  @ViewChild('modalProdutos') modalProdutos!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalExcluir') modalExcluir!: ElementRef<HTMLDialogElement>;

  constructor(
    private lanchesService: LanchesService,
    private ingredientesService: IngredientesService,
    private bebidasService: BebidasService,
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
    this.carregarBebidas();
  }

  get produtos() {
    return [
      ...this.lanches.map((item) => ({ ...item, tipo: 'lanche' as const })),
      ...this.bebidas.map((item) => ({ ...item, tipo: 'bebida' as const })),
    ];
  }

  get ingredientesVazios(): boolean {
    return this.tipoProduto === 'lanche' && this.ingredientes.some((i) => i.id !== undefined && !i.texto.trim());
  }

  carregarBebidas(): void {
    this.carregandoBebidas = true;
    this.erroBebidas = false;
    this.bebidasService.getBebidas().pipe(finalize(() => {
      this.carregandoBebidas = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.bebidas = dados),
      error: () => (this.erroBebidas = true),
    });
  }

  mudarTipo(tipo: 'lanche' | 'bebida'): void {
    if (this.lancheSalvoId !== null || this.salvando) return;
    this.tipoProduto = tipo;
    this.ingredientes = [{ texto: '' }];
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
    this.consultaIngredientes++;
    this.carregandoIngredientes = false;
    this.resultadoIncerto = false;
    this.tipoProduto = 'lanche';
    this.lancheEditando = lanche?.id ?? null;
    this.lancheSalvoId = null;
    this.ingredientes = [{ texto: '' }];
    this.ingredientesOriginais = [];
    this.erroIngredientes = false;
    this.erroSalvar = false;
    this.formLanche.reset(lanche ? {
      nome: lanche.nome,
      precoVenda: lanche.precoVenda,
      precoCusto: lanche.precoCusto,
    } : { nome: '', precoVenda: null, precoCusto: null });
    this.modalProdutos.nativeElement.showModal();
    if (lanche) this.carregarIngredientes(lanche.id);
  }

  abrirModalBebida(bebida: Bebidas): void {
    this.consultaIngredientes++;
    this.resultadoIncerto = false;
    this.tipoProduto = 'bebida';
    this.lancheEditando = bebida.id;
    this.lancheSalvoId = null;
    this.carregandoIngredientes = false;
    this.erroIngredientes = false;
    this.erroSalvar = false;
    this.formLanche.reset({ nome: bebida.nome, precoVenda: bebida.precoVenda, precoCusto: bebida.precoCusto });
    this.modalProdutos.nativeElement.showModal();
  }

  carregarIngredientes(id: number): void {
    const consulta = ++this.consultaIngredientes;
    this.carregandoIngredientes = true;
    this.erroIngredientes = false;
    this.ingredientesService.getIngredientes(id).pipe(finalize(() => {
      if (consulta !== this.consultaIngredientes) return;
      this.carregandoIngredientes = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => {
        if (consulta !== this.consultaIngredientes) return;
        this.ingredientesOriginais = dados;
        this.ingredientes = dados.length ? dados.map((i) => ({ id: i.id, texto: i.ingredientes })) : [{ texto: '' }];
      },
      error: () => { if (consulta === this.consultaIngredientes) this.erroIngredientes = true; },
    });
  }

  adicionarCampoIngrediente(): void {
    this.ingredientes.push({ texto: '' });
  }

  removerCampoIngrediente(indice: number): void {
    this.ingredientes.splice(indice, 1);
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
    this.consultaIngredientes++;
    this.carregandoIngredientes = false;
    this.lancheSalvoId = null;
    this.resultadoIncerto = false;
    this.formLanche.reset();
    this.lancheEditando = null;
    this.erroSalvar = false;
  }

  salvarProduto(): void {
    if (this.formLanche.invalid || this.salvando || this.carregandoIngredientes || this.erroIngredientes || this.resultadoIncerto) return;
    if (this.ingredientesVazios) return;

    const valores: NovoLanche = this.formLanche.value;
    const lanche = { ...valores, nome: valores.nome.trim() };
    const id = this.lancheSalvoId ?? this.lancheEditando;
    this.salvando = true;
    this.erroSalvar = false;
    this.mensagem = '';

    if (this.tipoProduto === 'bebida') {
      this.salvarBebida(lanche, id);
      return;
    }

    const requisicao = id === null
      ? this.lanchesService.cadastrarLanche(lanche)
      : this.lanchesService.editarLanche(id, lanche);

    requisicao.pipe(
      switchMap((salvo) => {
        this.lancheSalvoId = salvo.id;
        const operacoes: Observable<unknown>[] = [];
        this.ingredientes.forEach((item) => {
          const texto = item.texto.trim();
          if (!texto) return;
          const dados = { lanche: { id: salvo.id }, ingredientes: texto };
          if (item.id !== undefined) {
            const original = this.ingredientesOriginais.find((i) => i.id === item.id);
            if (original?.ingredientes !== texto) {
              operacoes.push(this.ingredientesService.editarIngrediente(item.id, dados).pipe(
                tap((atualizado) => {
                  this.ingredientesOriginais = this.ingredientesOriginais.map((i) => i.id === atualizado.id ? atualizado : i);
                }),
              ));
            }
          } else {
            operacoes.push(this.ingredientesService.cadastrarIngrediente(dados).pipe(
              tap((criado) => {
                item.id = criado.id;
                this.ingredientesOriginais.push(criado);
              }),
            ));
          }
        });
        this.ingredientesOriginais.filter((original) => !this.ingredientes.some((i) => i.id === original.id))
          .forEach((original) => operacoes.push(this.ingredientesService.deletarIngrediente(original.id).pipe(
            tap(() => { this.ingredientesOriginais = this.ingredientesOriginais.filter((i) => i.id !== original.id); }),
          )));
        return operacoes.length ? concat(...operacoes).pipe(toArray()) : of([]);
      }),
      finalize(() => {
        this.salvando = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.mensagem = this.lancheEditando === null ? 'Lanche cadastrado com sucesso.' : 'Lanche atualizado com sucesso.';
        this.modalProdutos.nativeElement.close();
        this.carregarLanches();
      },
      error: (erro: { status: number }) => {
        this.erroSalvar = true;
        this.resultadoIncerto = erro.status === 0 || erro.status >= 500;
        this.carregarLanches();
      },
    });
  }

  salvarBebida(bebida: NovoLanche, id: number | null): void {
    const requisicao = id === null ? this.bebidasService.cadastrarBebida(bebida)
      : this.bebidasService.editarBebida(id, bebida);
    requisicao.pipe(finalize(() => {
      this.salvando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = id === null ? 'Bebida cadastrada com sucesso.' : 'Bebida atualizada com sucesso.';
        this.modalProdutos.nativeElement.close();
        this.carregarBebidas();
      },
      error: (erro: { status: number }) => {
        this.erroSalvar = true;
        this.resultadoIncerto = erro.status === 0 || erro.status >= 500;
        this.carregarBebidas();
      },
    });
  }

  abrirModalExcluir(lanche: Lanches): void {
    this.tipoExcluir = 'lanche';
    this.lancheExcluir = lanche;
    this.erroExcluir = false;
    this.modalExcluir.nativeElement.showModal();
  }

  abrirModalExcluirBebida(bebida: Bebidas): void {
    this.tipoExcluir = 'bebida';
    this.lancheExcluir = bebida;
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

    const tipo = this.tipoExcluir;
    const requisicao = tipo === 'lanche' ? this.lanchesService.deletarLanche(this.lancheExcluir.id)
      : this.bebidasService.deletarBebida(this.lancheExcluir.id);
    requisicao.pipe(
      finalize(() => {
        this.excluindo = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.mensagem = tipo === 'lanche' ? 'Lanche excluído com sucesso.' : 'Bebida excluída com sucesso.';
        this.modalExcluir.nativeElement.close();
        if (tipo === 'lanche') this.carregarLanches();
        else this.carregarBebidas();
      },
      error: () => (this.erroExcluir = true),
    });
  }
}
