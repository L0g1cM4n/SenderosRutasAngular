import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { REFUGIO_PRUEBA, SENDERO_PRUEBA, SENDERO_PRUEBA_2 } from './pruebas/fixtures';

const URL_SENDEROS = 'datos/senderos.json';
const URL_REFUGIOS = 'datos/refugios.json';

async function esperarPeticion(http: HttpTestingController, url: string): Promise<TestRequest> {
  for (let intento = 0; intento < 60; intento++) {
    const [peticion] = http.match(url);
    if (peticion) {
      return peticion;
    }
    await TestBed.tick();
    await new Promise((resolver) => setTimeout(resolver, 0));
  }
  throw new Error(`No se registró ninguna petición a ${url}`);
}

describe('Rutas · navegación real', () => {
  let http: HttpTestingController;
  let router: Router;
  let arnes: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    arnes = await RouterTestingHarness.create();
  });

  afterEach(() => {
    localStorage.clear();
    http.verify();
    vi.restoreAllMocks();
  });

  it('/inicio redirige a / y muestra la portada', async () => {
    const navegacion = arnes.navigateByUrl('/inicio');

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([REFUGIO_PRUEBA]);

    await navegacion;
    arnes.detectChanges();

    expect(router.url).toBe('/');
    const elemento = arnes.routeNativeElement as HTMLElement;
    expect(elemento.querySelector('h1')?.textContent).toContain(
      'La montaña se disfruta mejor cuando se camina con cabeza',
    );
  });

  it('/ayuda redirige a /guia', async () => {
    await arnes.navigateByUrl('/ayuda');
    arnes.detectChanges();

    expect(router.url).toBe('/guia');
    const elemento = arnes.routeNativeElement as HTMLElement;
    expect(elemento.querySelector('h1')?.textContent).toContain('Guía de seguridad en montaña');
  });

  it('/acerca muestra la página del club', async () => {
    await arnes.navigateByUrl('/acerca');
    arnes.detectChanges();

    expect(router.url).toBe('/acerca');
    const elemento = arnes.routeNativeElement as HTMLElement;
    expect(elemento.querySelector('h1')?.textContent).toContain('Acerca del club');
    expect(elemento.textContent).toContain('Tres compromisos del club');
  });

  it('una ruta desconocida muestra la página 404 con la URL solicitada', async () => {
    const desconocida = '/ruta-que-no-existe';

    await arnes.navigateByUrl(desconocida);
    arnes.detectChanges();

    const elemento = arnes.routeNativeElement as HTMLElement;
    expect(router.url).toBe(desconocida);
    expect(elemento.textContent).toContain('404');
    expect(elemento.querySelector('h1')?.textContent).toContain('Te has salido del sendero');
    expect(elemento.textContent).toContain(`URL solicitada: ${desconocida}`);
  });
});
