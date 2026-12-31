import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Bebidas, BebidaRequest } from '../../interfaces/bebidas';
import { BebidasService } from '../../services/bebidas';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-bebidas',
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './bebidas.html',
  styleUrl: './bebidas.scss',
})
export class BebidasComponent implements OnInit {
  bebidas: Bebidas[] = [];
  formBebida: FormGroup;
  carregando = false;
  erroLista = false;
  salvando = false;
  erroSalvar = false;
  mensagem = '';
  bebidaEditando: number | null = null;
  bebidaExcluir: Bebidas | null = null;
  excluindo = false;
  erroExcluir = false;
  @ViewChild('modalExcluir') modalExcluir!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalBebida') modalBebida!: ElementRef<HTMLDialogElement>;

  constructor(private bebidasService: BebidasService, private fb: FormBuilder,
              private cdr: ChangeDetectorRef) {
    this.formBebida = this.fb.group({
      nome: ['', [Validators.required, Validators.pattern(/\S/)]],
      precoVenda: [null, [Validators.required, Validators.min(0)]],
      precoCusto: [null, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.carregarBebidas();
  }

  carregarBebidas(): void {
    this.carregando = true;
    this.erroLista = false;
    this.bebidasService.getBebidas().pipe(finalize(() => {
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.bebidas = dados),
      error: () => (this.erroLista = true),
    });
  }

  abrirModal(bebida?: Bebidas): void {
    this.erroSalvar = false;
    this.bebidaEditando = bebida?.id ?? null;
    this.formBebida.reset(bebida ? {
      nome: bebida.nome, precoVenda: bebida.precoVenda, precoCusto: bebida.precoCusto,
    } : { nome: '', precoVenda: null, precoCusto: null });
    this.modalBebida.nativeElement.showModal();
  }

  fecharModal(): void {
    if (!this.salvando) this.modalBebida.nativeElement.close();
  }

  salvarBebida(): void {
    if (this.formBebida.invalid || this.salvando) return;
    const valores: BebidaRequest = this.formBebida.value;
    const bebida = { ...valores, nome: valores.nome.trim() };
    this.salvando = true;
    this.erroSalvar = false;
    this.mensagem = '';
    const id = this.bebidaEditando;
    const requisicao = id === null ? this.bebidasService.cadastrarBebida(bebida)
      : this.bebidasService.editarBebida(id, bebida);
    requisicao.pipe(finalize(() => {
      this.salvando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = id === null ? 'Bebida cadastrada com sucesso.' : 'Bebida atualizada com sucesso.';
        this.modalBebida.nativeElement.close();
        this.carregarBebidas();
      },
      error: () => (this.erroSalvar = true),
    });
  }

  abrirExcluir(bebida: Bebidas): void {
    this.bebidaExcluir = bebida;
    this.erroExcluir = false;
    this.modalExcluir.nativeElement.showModal();
  }

  fecharExcluir(): void {
    if (!this.excluindo) this.modalExcluir.nativeElement.close();
  }

  excluirBebida(): void {
    if (!this.bebidaExcluir || this.excluindo) return;
    this.excluindo = true;
    this.erroExcluir = false;
    this.mensagem = '';
    this.bebidasService.deletarBebida(this.bebidaExcluir.id).pipe(finalize(() => {
      this.excluindo = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = 'Bebida excluída com sucesso.';
        this.modalExcluir.nativeElement.close();
        this.carregarBebidas();
      },
      error: () => (this.erroExcluir = true),
    });
  }
}
