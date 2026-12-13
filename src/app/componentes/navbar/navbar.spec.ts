import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navbar } from './navbar';

describe('Navbar', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('muestra los enlaces principales del menú, incluido /acerca', () => {
    const fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;
    const enlaces = Array.from(elemento.querySelectorAll<HTMLAnchorElement>('.nav a')).map(
      (enlace) => enlace.getAttribute('href'),
    );

    expect(enlaces).toContain('/');
    expect(enlaces).toContain('/senderos');
    expect(enlaces).toContain('/refugios');
    expect(enlaces).toContain('/guia');
    expect(enlaces).toContain('/acerca');
    expect(enlaces).toContain('/contacto');
  });

  it('abre y cierra el menú móvil con el botón de navegación', () => {
    const fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;
    const boton = elemento.querySelector('.menu-btn') as HTMLButtonElement;
    const nav = elemento.querySelector('.nav') as HTMLElement;

    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('nav--abierto')).toBe(false);

    boton.click();
    fixture.detectChanges();

    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(nav.classList.contains('nav--abierto')).toBe(true);

    boton.click();
    fixture.detectChanges();

    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('nav--abierto')).toBe(false);
  });
});
