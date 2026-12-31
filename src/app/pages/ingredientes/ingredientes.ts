import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Lanches } from '../../interfaces/lanches';
import { Ingredientes } from '../../interfaces/ingredientes';
import { IngredientesService } from '../../services/ingredientes';

@Component({
  selector: 'app-ingredientes',
  imports: [ReactiveFormsModule],
  templateUrl: './ingredientes.html',
  styleUrl: './ingredientes.scss',
})
export class IngredientesComponent {
  lanche: Lanches | null = null;
  ingredientes: Ingredientes[] = [];
  carregando = false;
  erroLista = false;
  private consulta = 0;
  @ViewChild('modal') modal!: ElementRef<HTMLDialogElement>;
  @ViewChild('formModal') formModal!: ElementRef<HTMLDialogElement>;
  formIngrediente: FormGroup;
  salvando = false;
  erroSalvar = false;
  mensagem = '';
  ingredienteEditando: number | null = null;
  @ViewChild('excluirModal') excluirModal!: ElementRef<HTMLDialogElement>;
  ingredienteExcluir: Ingredientes | null = null;
  excluindo = false;
  erroExcluir = false;

  constructor(private service: IngredientesService, private cdr: ChangeDetectorRef, private fb: FormBuilder) {
    this.formIngrediente = this.fb.group({
      ingredientes: ['', [Validators.required, Validators.pattern(/\S/)]],
    });
  }

  abrir(lanche: Lanches): void {
    this.lanche = lanche;
    this.mensagem = '';
    this.modal.nativeElement.showModal();
    this.carregar();
  }

  carregar(): void {
    if (!this.lanche) return;
    const consulta = ++this.consulta;
    this.carregando = true;
    this.erroLista = false;
    this.service.getIngredientes(this.lanche.id).pipe(finalize(() => {
      if (consulta !== this.consulta) return;
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => { if (consulta === this.consulta) this.ingredientes = dados; },
      error: () => { if (consulta === this.consulta) this.erroLista = true; },
    });
  }

  fechar(): void {
    this.modal.nativeElement.close();
  }

  abrirFormulario(ingrediente?: Ingredientes): void {
    this.erroSalvar = false;
    this.ingredienteEditando = ingrediente?.id ?? null;
    this.formIngrediente.reset({ ingredientes: ingrediente?.ingredientes ?? '' });
    this.formModal.nativeElement.showModal();
  }

  fecharFormulario(): void {
    if (!this.salvando) this.formModal.nativeElement.close();
  }

  salvar(): void {
    if (!this.lanche || this.formIngrediente.invalid || this.salvando) return;
    const dados = {
      lanche: { id: this.lanche.id },
      ingredientes: this.formIngrediente.value.ingredientes.trim() as string,
    };
    this.salvando = true;
    this.erroSalvar = false;
    this.mensagem = '';
    const id = this.ingredienteEditando;
    const requisicao = id === null ? this.service.cadastrarIngrediente(dados)
      : this.service.editarIngrediente(id, dados);
    requisicao.pipe(finalize(() => {
      this.salvando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = 'Ingredientes salvos com sucesso.';
        this.formModal.nativeElement.close();
        this.carregar();
      },
      error: () => (this.erroSalvar = true),
    });
  }

  abrirExcluir(ingrediente: Ingredientes): void {
    this.ingredienteExcluir = ingrediente;
    this.erroExcluir = false;
    this.excluirModal.nativeElement.showModal();
  }

  fecharExcluir(): void {
    if (!this.excluindo) this.excluirModal.nativeElement.close();
  }

  excluir(): void {
    if (!this.ingredienteExcluir || this.excluindo) return;
    this.excluindo = true;
    this.erroExcluir = false;
    this.mensagem = '';
    this.service.deletarIngrediente(this.ingredienteExcluir.id).pipe(finalize(() => {
      this.excluindo = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: () => {
        this.mensagem = 'Ingredientes excluídos com sucesso.';
        this.excluirModal.nativeElement.close();
        this.carregar();
      },
      error: () => (this.erroExcluir = true),
    });
  }
}
