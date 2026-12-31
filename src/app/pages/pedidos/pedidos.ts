import { CurrencyPipe, DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { Pedidos, PedidosResumo } from '../../interfaces/pedidos';
import { PedidosService } from '../../services/pedidos';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss',
})
export class PedidosComponent implements OnInit {
  pedidos: Pedidos[] = [];
  resumo: PedidosResumo | null = null;
  carregando = false;
  erroLista = false;
  carregandoResumo = false;
  erroResumo = false;
  @ViewChild('modalResumo') modalResumo!: ElementRef<HTMLDialogElement>;

  constructor(private service: PedidosService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.carregarPedidos();
  }

  carregarPedidos(): void {
    this.carregando = true;
    this.erroLista = false;
    this.service.getPedidos().pipe(finalize(() => {
      this.carregando = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.pedidos = dados),
      error: () => (this.erroLista = true),
    });
  }

  abrirResumo(id: number): void {
    this.resumo = null;
    this.erroResumo = false;
    this.modalResumo.nativeElement.showModal();
    this.carregarResumo(id);
  }

  carregarResumo(id: number): void {
    this.carregandoResumo = true;
    this.erroResumo = false;
    this.service.getPedidoResumo(id).pipe(finalize(() => {
      this.carregandoResumo = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (dados) => (this.resumo = dados),
      error: () => (this.erroResumo = true),
    });
  }

  fecharResumo(): void {
    this.modalResumo.nativeElement.close();
  }
}
