import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { LanchesService } from '../../services/lanches';
import { Lanches } from '../../interfaces/lanches';

@Component({
  selector: 'app-lanches',
  imports: [],
  templateUrl: './lanches.html',
  styleUrl: './lanches.scss',
})
export class LanchesComponent implements OnInit {
  lanches: Lanches[] = [];

  @ViewChild('modalProdutos') modalProdutos!: ElementRef<HTMLDialogElement>;

  constructor(private lanchesService: LanchesService) {}

  ngOnInit(): void {
    this.lanchesService.getLanches().subscribe({
      next: (dados) => {
        this.lanches = dados;
      },
      error: (erro) => {
        console.error('Erro ao buscar lanches:', erro);
      },
    });
  }

  abrirModalProdutos(): void {
    this.modalProdutos.nativeElement.showModal();
  }

  fecharModalProdutos(): void {
    this.modalProdutos.nativeElement.close();
  }
}
