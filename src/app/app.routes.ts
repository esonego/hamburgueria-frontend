import { Routes } from '@angular/router';
import { LanchesComponent } from './pages/lanches/lanches';
import { BebidasComponent } from './pages/bebidas/bebidas';

import { PedidosComponent } from './pages/pedidos/pedidos';

export const routes: Routes = [
  { path: 'produtos', component: LanchesComponent },
  { path: 'bebidas', component: BebidasComponent },
  { path: 'pedidos', component: PedidosComponent },
];
