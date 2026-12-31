import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BebidasComponent } from './bebidas';

describe('Bebidas', () => {
  it('consulta e apresenta as bebidas', async () => {
    await TestBed.configureTestingModule({
      imports: [BebidasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(BebidasComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: 'http://localhost:8080/bebidas' })
      .flush([{ id: 1, nome: 'Bebida teste', precoVenda: 8, precoCusto: 4 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Bebida teste');
    expect(fixture.nativeElement.textContent).toContain('8,00');
    http.verify();
  });
});
