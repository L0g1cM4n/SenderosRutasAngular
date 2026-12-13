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
import { REFUGIO_PRUEBA, SENDERO_PRUEBA } from '../../pruebas/fixtures';
import { RefugiosService } from '../../servicios/refugios.service';
import { DetalleRefugio } from './detalle-refugio';

const URL_REFUGIOS = 'datos/refugios.json';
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

async function esperarRender(arnes: RouterTestingHarness, condicion: () => boolean): Promise<void> {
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

describe('DetalleRefugio · reintento con navegación real', () => {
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

  it('recupera el refugio tras un error 500 y limpia la URL', async () => {
    const espiarResolver = vi.spyOn(RefugiosService.prototype, 'obtenerPorId$');

    const navegacion = arnes.navigateByUrl('/refugios/refugio-prueba', DetalleRefugio);

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush('fallo', { status: 500, statusText: 'Server Error' });

    // El resolver del padre falla y el de la hija `resumen` vuelve a intentar
    // la carga porque el servicio descarta la petición fallida.
    const segundaPeticion = await esperarPeticion(http, URL_REFUGIOS);
    segundaPeticion.flush('fallo', { status: 500, statusText: 'Server Error' });

    await navegacion;

    // El constructor del detalle carga el catálogo para enlazar el sendero.
    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);

    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;
    const error = raiz.querySelector('app-mensaje-error');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('No se pudieron cargar los refugios');
    expect(espiarResolver).toHaveBeenCalledTimes(2);

    const boton = Array.from(error?.querySelectorAll('button') ?? []).find((candidato) =>
      candidato.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeDefined();

    boton?.click();

    const peticionReintento = await esperarPeticion(http, URL_REFUGIOS);
    peticionReintento.flush([REFUGIO_PRUEBA]);

    await esperarRender(
      arnes,
      () =>
        !router.url.includes('reintento') &&
        !!raiz.querySelector('h1')?.textContent?.includes(REFUGIO_PRUEBA.nombre),
    );

    expect(raiz.querySelector('app-mensaje-error')).toBeNull();
    expect(raiz.querySelector('h1')?.textContent).toContain(REFUGIO_PRUEBA.nombre);
    expect(raiz.textContent).toContain(SENDERO_PRUEBA.nombre);
    expect(raiz.textContent).toContain(REFUGIO_PRUEBA.descripcion);
    expect(router.url).toBe('/refugios/refugio-prueba/resumen');
    expect(espiarResolver).toHaveBeenCalledTimes(4);
    expect(http.match(URL_REFUGIOS)).toHaveLength(0);
  });

  it('carga las pestañas hijas de forma diferida y no repite peticiones al cambiar', async () => {
    const espiarResolver = vi.spyOn(RefugiosService.prototype, 'obtenerPorId$');

    const navegacion = arnes.navigateByUrl('/refugios/refugio-prueba', DetalleRefugio);
    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([REFUGIO_PRUEBA]);
    await navegacion;

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);
    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/refugios/refugio-prueba/resumen');
    expect(raiz.textContent).toContain(REFUGIO_PRUEBA.descripcion);
    expect(espiarResolver).toHaveBeenCalledTimes(2);

    const pestanas = Array.from(raiz.querySelectorAll<HTMLAnchorElement>('.pestanas a')).map(
      (enlace) => enlace.getAttribute('href'),
    );

    expect(pestanas).toEqual([
      '/refugios/refugio-prueba/resumen',
      '/refugios/refugio-prueba/servicios',
    ]);
    expect(raiz.querySelector('.pestanas a.activa')?.textContent).toContain('Resumen');

    await arnes.navigateByUrl('/refugios/refugio-prueba/servicios');
    arnes.detectChanges();

    expect(router.url).toBe('/refugios/refugio-prueba/servicios');
    expect(raiz.textContent).toContain('Camas');
    expect(raiz.textContent).toContain('Agua potable');
    expect(espiarResolver).toHaveBeenCalledTimes(3);
    expect(http.match(URL_REFUGIOS)).toHaveLength(0);
    expect(raiz.querySelector('.pestanas a.activa')?.textContent).toContain('Servicios');

    await arnes.navigateByUrl('/refugios/refugio-prueba/resumen');
    arnes.detectChanges();

    expect(raiz.textContent).toContain(REFUGIO_PRUEBA.descripcion);
    expect(espiarResolver).toHaveBeenCalledTimes(4);
    expect(http.match(URL_REFUGIOS)).toHaveLength(0);
  });

  it('mantiene la pestaña activa al reintentar tras un error 500', async () => {
    const navegacion = arnes.navigateByUrl('/refugios/refugio-prueba/servicios', DetalleRefugio);

    const primeraPeticion = await esperarPeticion(http, URL_REFUGIOS);
    primeraPeticion.flush('fallo', { status: 500, statusText: 'Server Error' });
    const segundaPeticion = await esperarPeticion(http, URL_REFUGIOS);
    segundaPeticion.flush('fallo', { status: 500, statusText: 'Server Error' });

    await navegacion;

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);
    arnes.detectChanges();

    const raiz = arnes.fixture.nativeElement as HTMLElement;
    const error = raiz.querySelector('app-mensaje-error');
    expect(error).not.toBeNull();
    expect(router.url).toBe('/refugios/refugio-prueba/servicios');

    const boton = Array.from(error?.querySelectorAll('button') ?? []).find((candidato) =>
      candidato.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeDefined();

    boton?.click();

    const peticionReintento = await esperarPeticion(http, URL_REFUGIOS);
    peticionReintento.flush([REFUGIO_PRUEBA]);

    await esperarRender(
      arnes,
      () => !router.url.includes('reintento') && (raiz.textContent ?? '').includes('Agua potable'),
    );

    expect(router.url).toBe('/refugios/refugio-prueba/servicios');
    expect(raiz.querySelector('.pestanas a.activa')?.textContent).toContain('Servicios');
    expect(raiz.textContent).toContain('Camas');
    expect(http.match(URL_REFUGIOS)).toHaveLength(0);
  });
});
