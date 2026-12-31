import { Routes } from '@angular/router';
import { LanchesComponent } from './pages/lanches/lanches';
import { BebidasComponent } from './pages/bebidas/bebidas';

export const routes: Routes = [
  { path: 'produtos', component: LanchesComponent },
  { path: 'bebidas', component: BebidasComponent },
];
