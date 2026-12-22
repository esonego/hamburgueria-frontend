import { Component, OnInit } from '@angular/core';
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
}
