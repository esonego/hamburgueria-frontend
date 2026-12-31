import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { Lanches } from '../../interfaces/lanches';
import { Ingredientes } from '../../interfaces/ingredientes';
import { IngredientesService } from '../../services/ingredientes';

@Component({
  selector: 'app-ingredientes',
  templateUrl: './ingredientes.html',
  styleUrl: './ingredientes.scss',
})
export class IngredientesComponent {
  lanche: Lanches | null = null;
  ingredientes: Ingredientes[] = [];
  carregando = false;
  erroLista = false;
  @ViewChild('modal') modal!: ElementRef<HTMLDialogElement>;

  constructor(private service: IngredientesService, private cdr: ChangeDetectorRef) {
  }

  abrir(lanche: Lanches): void {
    this.lanche = lanche;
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
}
