import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/components/header/header';
import { LanchesComponent } from './pages/lanches/lanches';

@Component({
  imports: [RouterOutlet, Header, LanchesComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('hamburgueria-app');
}
