import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { LanchesService } from '../../services/lanches';
import { Lanches, NovoLanche } from '../../interfaces/lanches';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-lanches',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './lanches.html',
  styleUrl: './lanches.scss',
})
export class LanchesComponent implements OnInit {
  lanches: Lanches[] = [];
  formLanche: FormGroup;
  carregando = false;
  erroLista = false;
  cadastrando = false;
  erroCadastro = false;

  @ViewChild('modalProdutos') modalProdutos!: ElementRef<HTMLDialogElement>;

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

  abrirModalProdutos(): void {
    this.modalProdutos.nativeElement.showModal();
  }

  fecharModalProdutos(): void {
    if (this.cadastrando) return;
    this.modalProdutos.nativeElement.close();
  }

  fecharModalAoClicarFora(event: MouseEvent): void {
    if (event.target === this.modalProdutos.nativeElement) {
      this.fecharModalProdutos();
    }
  }

  limparModal(): void {
    this.formLanche.reset();
    this.erroCadastro = false;
  }

  cadastrarProduto(): void {
    if (this.formLanche.invalid || this.cadastrando) return;

    const valores: NovoLanche = this.formLanche.value;
    const novoLanche = { ...valores, nome: valores.nome.trim() };
    this.cadastrando = true;
    this.erroCadastro = false;

    this.lanchesService.cadastrarLanche(novoLanche).pipe(
      finalize(() => {
        this.cadastrando = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.carregarLanches();
        this.modalProdutos.nativeElement.close();
      },
      error: () => (this.erroCadastro = true),
    });
  }
}
