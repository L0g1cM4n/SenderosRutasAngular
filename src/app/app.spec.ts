import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('crea la aplicación', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra el enlace de salto, la navegación y el contenido principal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('.enlace-salto')?.textContent).toContain(
      'Saltar al contenido',
    );
    expect(elemento.querySelector('app-navbar')).toBeTruthy();
    expect(elemento.querySelector('main#contenido')).toBeTruthy();
    expect(elemento.querySelector('app-footer')).toBeTruthy();
  });

  it('expone el signal titulo en la cabecera sin cambiar la marca Cumbre', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    const marca = elemento.querySelector('.marca') as HTMLElement;

    expect(marca.getAttribute('aria-label')).toContain('Senderos');
    expect(marca.querySelector('.marca__texto strong')?.textContent).toContain('Cumbre');
    expect(marca.querySelector('.visualmente-oculto')?.textContent).toContain('Senderos');
  });
});
