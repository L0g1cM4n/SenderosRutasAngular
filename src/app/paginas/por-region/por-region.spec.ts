import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SENDERO_PRUEBA, SENDERO_PRUEBA_2 } from '../../pruebas/fixtures';

const URL_SENDEROS = 'datos/senderos.json';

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

describe('PorRegion', () => {
  let http: HttpTestingController;
  let router: Router;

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
  });

  afterEach(() => {
    localStorage.clear();
    http.verify();
    vi.restoreAllMocks();
  });

  it('muestra solo los senderos de la región indicada en la URL', async () => {
    const arnes = await RouterTestingHarness.create();

    const navegacion = arnes.navigateByUrl('/regiones/valle-de-pruebas');
    const peticion = await esperarPeticion(http, URL_SENDEROS);
    peticion.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await navegacion;
    arnes.detectChanges();

    const elemento = arnes.routeNativeElement as HTMLElement;
    const tarjetas = elemento.querySelectorAll('app-tarjeta-sendero');

    expect(router.url).toBe('/regiones/valle-de-pruebas');
    expect(elemento.querySelector('h1')?.textContent).toContain('Valle de Pruebas');
    expect(tarjetas).toHaveLength(1);
    expect(elemento.textContent).toContain(SENDERO_PRUEBA.nombre);
    expect(elemento.textContent).not.toContain(SENDERO_PRUEBA_2.nombre);
  });

  it('muestra un estado vacío cuando la región no tiene senderos', async () => {
    const arnes = await RouterTestingHarness.create();

    const navegacion = arnes.navigateByUrl('/regiones/luna');
    const peticion = await esperarPeticion(http, URL_SENDEROS);
    peticion.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await navegacion;
    arnes.detectChanges();

    const texto = arnes.routeNativeElement?.textContent ?? '';
    expect(texto).toContain('No conocemos senderos en esta región');
    expect(arnes.routeNativeElement?.querySelectorAll('app-tarjeta-sendero')).toHaveLength(0);
  });
});
