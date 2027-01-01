import { Routes } from '@angular/router';
import { LanchesComponent } from './pages/lanches/lanches';

import { PedidosComponent } from './pages/pedidos/pedidos';
import { AdicionaisComponent } from './pages/adicionais/adicionais';

export const routes: Routes = [
  { path: 'produtos', component: LanchesComponent },
  { path: 'bebidas', redirectTo: 'produtos' },
  { path: 'pedidos', component: PedidosComponent },
  { path: 'adicionais', component: AdicionaisComponent },
];
