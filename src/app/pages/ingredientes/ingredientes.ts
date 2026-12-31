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
  @ViewChild('modal') modal!: ElementRef<HTMLDialogElement>;
  @ViewChild('formModal') formModal!: ElementRef<HTMLDialogElement>;
  formIngrediente: FormGroup;
  salvando = false;
  erroSalvar = false;
  mensagem = '';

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
    this.carregando = true;
    this.erroLista = false;
    this.service.getIngredientes(this.lanche.id).pipe(finalize(() => {
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.ingredientes = dados),
      error: () => (this.erroLista = true),
    });
  }

  fechar(): void {
    this.modal.nativeElement.close();
  }

  abrirFormulario(): void {
    this.erroSalvar = false;
    this.formIngrediente.reset({ ingredientes: '' });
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
    const requisicao = this.service.cadastrarIngrediente(dados);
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
}
