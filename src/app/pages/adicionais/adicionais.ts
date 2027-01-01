import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Adicionais, AdicionalRequest } from '../../interfaces/adicionais';
import { Lanches } from '../../interfaces/lanches';
import { AdicionaisService } from '../../services/adicionais';
import { LanchesService } from '../../services/lanches';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-adicionais',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './adicionais.html',
  styleUrl: './adicionais.scss',
})
export class AdicionaisComponent implements OnInit {
  adicionais: Adicionais[] = [];
  lanches: Lanches[] = [];
  formAdicional: FormGroup;
  carregando = false;
  carregandoLanches = false;
  erroLista = false;
  erroLanches = false;
  salvando = false;
  excluindo = false;
  erroSalvar = false;
  erroExcluir = false;
  editando: number | null = null;
  excluirSelecionado: Adicionais | null = null;
  mensagem = '';

  @ViewChild('modalCadastro') modalCadastro!: ElementRef<HTMLDialogElement>;
  @ViewChild('modalExcluir') modalExcluir!: ElementRef<HTMLDialogElement>;

  constructor(private service: AdicionaisService, private lanchesService: LanchesService,
              private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.formAdicional = this.fb.group({
      nome: ['', [Validators.required, Validators.pattern(/\S/)]],
      preco: [null, [Validators.required, Validators.min(0)]],
      lancheId: [null],
    });
  }

  ngOnInit(): void {
    this.carregarAdicionais();
    this.carregarLanches();
  }

  carregarAdicionais(): void {
    this.carregando = true;
    this.erroLista = false;
    this.service.getAdicionais().pipe(finalize(() => {
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.adicionais = dados),
      error: () => (this.erroLista = true),
    });
  }

  carregarLanches(): void {
    this.carregandoLanches = true;
    this.erroLanches = false;
    this.lanchesService.getLanches().pipe(finalize(() => {
      this.carregandoLanches = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.lanches = dados),
      error: () => (this.erroLanches = true),
    });
  }

  abrirCadastro(adicional?: Adicionais): void {
    this.editando = adicional?.id ?? null;
    this.erroSalvar = false;
    this.formAdicional.reset({
      nome: adicional?.nome ?? '',
      preco: adicional?.preco ?? null,
      lancheId: adicional?.lanche?.id ?? null,
    });
    this.modalCadastro.nativeElement.showModal();
  }

  fecharCadastro(): void {
    if (!this.salvando) this.modalCadastro.nativeElement.close();
  }

  salvar(): void {
    if (this.formAdicional.invalid || this.salvando || this.carregandoLanches || this.erroLanches) return;
    const { nome, preco, lancheId } = this.formAdicional.value;
    const dados: AdicionalRequest = { nome: nome.trim(), preco, lanche: lancheId === null ? null : { id: lancheId } };
    const id = this.editando;
    this.salvando = true;
    this.erroSalvar = false;
    this.mensagem = '';
    const requisicao = id === null ? this.service.cadastrarAdicional(dados) : this.service.editarAdicional(id, dados);
    requisicao.pipe(finalize(() => {
      this.salvando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = id === null ? 'Adicional cadastrado com sucesso.' : 'Adicional atualizado com sucesso.';
        this.modalCadastro.nativeElement.close();
        this.carregarAdicionais();
      },
      error: () => (this.erroSalvar = true),
    });
  }

  abrirExcluir(adicional: Adicionais): void {
    this.excluirSelecionado = adicional;
    this.erroExcluir = false;
    this.modalExcluir.nativeElement.showModal();
  }

  fecharExcluir(): void {
    if (!this.excluindo) this.modalExcluir.nativeElement.close();
  }

  excluir(): void {
    if (!this.excluirSelecionado || this.excluindo) return;
    this.excluindo = true;
    this.erroExcluir = false;
    this.mensagem = '';
    this.service.deletarAdicional(this.excluirSelecionado.id).pipe(finalize(() => {
      this.excluindo = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = 'Adicional excluído com sucesso.';
        this.modalExcluir.nativeElement.close();
        this.carregarAdicionais();
      },
      error: () => (this.erroExcluir = true),
    });
  }
}
