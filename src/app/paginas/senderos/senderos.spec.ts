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

function nombresDeTarjetas(elemento: HTMLElement): string[] {
  return Array.from(elemento.querySelectorAll('app-tarjeta-sendero h3')).map(
    (titulo) => titulo.textContent?.trim() ?? '',
  );
}

describe('Senderos · orden desde la URL', () => {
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

  /**
   * Navega al catálogo y responde con los senderos en orden inverso a su
   * distancia. Así el orden final solo puede deberse al criterio de la URL.
   */
  async function navegar(url: string): Promise<HTMLElement> {
    const navegacion = arnes.navigateByUrl(url);
    const peticion = await esperarPeticion(http, URL_SENDEROS);
    peticion.flush([SENDERO_PRUEBA_2, SENDERO_PRUEBA]);

    await navegacion;
    arnes.detectChanges();
    await TestBed.tick();
    arnes.detectChanges();

    return arnes.routeNativeElement as HTMLElement;
  }

  it('lee ?orden=distancia y ordena las tarjetas por distancia ascendente', async () => {
    const elemento = await navegar('/senderos?orden=distancia');

    const selector = elemento.querySelector<HTMLSelectElement>('#filtro-orden');
    expect(selector?.value).toBe('distancia');
    expect(nombresDeTarjetas(elemento)).toEqual([SENDERO_PRUEBA.nombre, SENDERO_PRUEBA_2.nombre]);
    expect(router.url).toBe('/senderos?orden=distancia');
  });

  it('al cambiar el orden conserva el filtro de dificultad en la URL', async () => {
    const elemento = await navegar('/senderos?dificultad=alta&orden=distancia');

    expect(nombresDeTarjetas(elemento)).toEqual([SENDERO_PRUEBA_2.nombre]);

    const selector = elemento.querySelector<HTMLSelectElement>('#filtro-orden');
    expect(selector).not.toBeNull();
    selector!.value = 'duracion';
    selector!.dispatchEvent(new Event('change'));

    await arnes.fixture.whenStable();
    await TestBed.tick();
    arnes.detectChanges();

    const parametros = router.parseUrl(router.url).queryParamMap;
    expect(parametros.get('dificultad')).toBe('alta');
    expect(parametros.get('orden')).toBe('duracion');
    expect(nombresDeTarjetas(elemento)).toEqual([SENDERO_PRUEBA_2.nombre]);
  });
});
