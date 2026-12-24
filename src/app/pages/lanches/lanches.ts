import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LanchesService } from '../../services/lanches';
import { Lanches, NovoLanche } from '../../interfaces/lanches';

@Component({
  selector: 'app-lanches',
  imports: [ReactiveFormsModule],
  templateUrl: './lanches.html',
  styleUrl: './lanches.scss',
})
export class LanchesComponent implements OnInit {
  lanches: Lanches[] = [];
  formLanche: FormGroup;

  @ViewChild('modalProdutos') modalProdutos!: ElementRef<HTMLDialogElement>;

  constructor(
    private lanchesService: LanchesService,
    private fb: FormBuilder,
  ) {
    this.formLanche = this.fb.group({
      nome: ['', Validators.required],
      precoVenda: [null, [Validators.required, Validators.min(0)]],
      precoCusto: [null, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.carregarLanches();
  }

  carregarLanches(): void {
    this.lanchesService.getLanches().subscribe({
      next: (dados) => (this.lanches = dados),
      error: (erro) => console.error('Erro ao buscar lanches:', erro),
    });
  }

  abrirModalProdutos(): void {
    this.modalProdutos.nativeElement.showModal();
  }

  fecharModalProdutos(): void {
    this.formLanche.reset();
    this.modalProdutos.nativeElement.close();
  }

  cadastrarProduto(): void {
    if (this.formLanche.invalid) return;

    const novoLanche = this.formLanche.value;
    console.log('Dados prontos para enviar:', novoLanche);

    this.lanchesService.cadastrarLanche(novoLanche).subscribe({
      next: () => {
        this.carregarLanches();
        this.fecharModalProdutos();
      },
      error: (erro) => console.error('Erro ao cadastrar:', erro),
    });
  }
}
