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
import { CatalogoService } from '../../servicios/catalogo.service';
import { DetalleSendero } from './detalle-sendero';

const URL_SENDEROS = 'datos/senderos.json';
const URL_REFUGIOS = 'datos/refugios.json';

async function esperarPeticion(
  http: HttpTestingController,
  url: string,
): Promise<TestRequest> {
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

async function esperarRender(
  arnes: RouterTestingHarness,
  condicion: () => boolean,
): Promise<void> {
  for (let intento = 0; intento < 60; intento++) {
    arnes.detectChanges();
    await TestBed.tick();
    if (condicion()) {
      return;
    }
    await new Promise((resolver) => setTimeout(resolver, 0));
  }
  throw new Error('La vista no llegó al estado esperado');
}

describe('DetalleSendero · reintento con navegación real', () => {
  let http: HttpTestingController;
  let router: Router;
  let arnes: RouterTestingHarness;

  beforeEach(async () => {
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
    vi.restoreAllMocks();
    http.verify();
  });

  it('recupera el sendero y la ruta hija tras un error 500 y limpia la URL', async () => {
    const espiarResolver = vi.spyOn(CatalogoService.prototype, 'obtenerPorId$');

    const navegacion = arnes.navigateByUrl('/senderos/sendero-prueba', DetalleSendero);

    const primeraPeticion = await esperarPeticion(http, URL_SENDEROS);
    primeraPeticion.flush('fallo', { status: 500, statusText: 'Server Error' });

    // El resolver del padre falla, pero el de la hija '' vuelve a intentar la
    // carga porque el servicio descarta la petición fallida.
    const segundaPeticion = await esperarPeticion(http, URL_SENDEROS);
    segundaPeticion.flush('fallo', { status: 500, statusText: 'Server Error' });

    await navegacion;
    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;
    const error = raiz.querySelector('app-mensaje-error');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('No se pudieron cargar los senderos');
    expect(espiarResolver).toHaveBeenCalledTimes(2);

    const boton = Array.from(error?.querySelectorAll('button') ?? []).find((candidato) =>
      candidato.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeDefined();

    boton?.click();

    const peticionReintento = await esperarPeticion(http, URL_SENDEROS);
    peticionReintento.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);

    // Al renderizarse Resumen se consulta el recurso de refugios.
    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([]);

    await esperarRender(
      arnes,
      () =>
        !router.url.includes('reintento') &&
        (raiz.textContent ?? '').includes(SENDERO_PRUEBA.descripcion),
    );

    const texto = raiz.textContent ?? '';
    expect(raiz.querySelector('app-mensaje-error')).toBeNull();
    expect(raiz.querySelector('h1')?.textContent).toContain(SENDERO_PRUEBA.nombre);
    // La descripción solo la pinta la ruta hija, así que confirma que su
    // resolver también se reejecutó y recibió el sendero recuperado.
    expect(texto).toContain(SENDERO_PRUEBA.descripcion);
    expect(router.url).toBe('/senderos/sendero-prueba/resumen');
    expect(espiarResolver).toHaveBeenCalledTimes(4);
    expect(http.match(URL_SENDEROS)).toHaveLength(0);
  });

  it('mantiene las navegaciones entre senderos y los cambios de pestaña', async () => {
    const espiarResolver = vi.spyOn(CatalogoService.prototype, 'obtenerPorId$');

    const navegacion = arnes.navigateByUrl('/senderos/sendero-prueba', DetalleSendero);
    const peticionInicial = await esperarPeticion(http, URL_SENDEROS);
    peticionInicial.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await navegacion;

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([]);
    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;
    expect(router.url).toBe('/senderos/sendero-prueba/resumen');
    expect(raiz.querySelector('h1')?.textContent).toContain(SENDERO_PRUEBA.nombre);
    expect(espiarResolver).toHaveBeenCalledTimes(2);

    await arnes.navigateByUrl('/senderos/sendero-prueba-2', DetalleSendero);
    arnes.detectChanges();

    expect(raiz.querySelector('h1')?.textContent).toContain(SENDERO_PRUEBA_2.nombre);
    expect(raiz.querySelector('app-mensaje-error')).toBeNull();
    expect(espiarResolver).toHaveBeenCalledTimes(4);
    expect(http.match(URL_SENDEROS)).toHaveLength(0);

    await arnes.navigateByUrl('/senderos/sendero-prueba-2/fotos');
    arnes.detectChanges();

    expect(raiz.textContent).toContain(`Fotografías de ${SENDERO_PRUEBA_2.nombre}`);
    // Cambiar de pestaña reejecuta el resolver de la nueva hija, pero no el del
    // padre ni el de la pestaña anterior.
    expect(espiarResolver).toHaveBeenCalledTimes(5);
    expect(http.match(URL_SENDEROS)).toHaveLength(0);
  });

  it('usa pestañas relativas y el botón Volver a la lista navega al catálogo ordenado', async () => {
    const navegacion = arnes.navigateByUrl('/senderos/sendero-prueba', DetalleSendero);
    const peticionInicial = await esperarPeticion(http, URL_SENDEROS);
    peticionInicial.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await navegacion;

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([]);
    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;
    const pestanas = Array.from(
      raiz.querySelectorAll<HTMLAnchorElement>('.pestanas a'),
    ).map((enlace) => enlace.getAttribute('href'));

    expect(pestanas).toEqual([
      '/senderos/sendero-prueba/resumen',
      '/senderos/sendero-prueba/fotos',
      '/senderos/sendero-prueba/mapa',
      '/senderos/sendero-prueba/opiniones',
      '/senderos/sendero-prueba/planear',
    ]);

    const volver = Array.from(raiz.querySelectorAll('button')).find((boton) =>
      boton.textContent?.includes('Volver a la lista'),
    );
    expect(volver).toBeDefined();

    volver?.click();

    await esperarRender(arnes, () => router.url === '/senderos?orden=distancia');
    expect(router.url).toBe('/senderos?orden=distancia');
  });
});
