import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CurrencyPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { finalize } from 'rxjs';
import { Bebidas } from '../../interfaces/bebidas';
import { BebidasService } from '../../services/bebidas';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-bebidas',
  imports: [CurrencyPipe],
  templateUrl: './bebidas.html',
  styleUrl: './bebidas.scss',
})
export class BebidasComponent implements OnInit {
  bebidas: Bebidas[] = [];
  carregando = false;
  erroLista = false;

  constructor(private bebidasService: BebidasService, private cdr: ChangeDetectorRef) {}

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
}
