import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from '../../app.routes';
import { REFUGIO_PRUEBA, SENDERO_PRUEBA } from '../../pruebas/fixtures';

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

describe('Refugios', () => {
  let http: HttpTestingController;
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
    arnes = await RouterTestingHarness.create();
  });

  afterEach(() => {
    localStorage.clear();
    http.verify();
  });

  async function cargarRefugios(): Promise<HTMLElement> {
    const navegacion = arnes.navigateByUrl('/refugios');

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([REFUGIO_PRUEBA]);

    await navegacion;
    arnes.detectChanges();
    await TestBed.tick();
    arnes.detectChanges();

    return arnes.routeNativeElement as HTMLElement;
  }

  it('muestra los refugios y el número real de resultados', async () => {
    const elemento = await cargarRefugios();

    expect(elemento.querySelectorAll('app-tarjeta-refugio')).toHaveLength(1);
    expect(elemento.querySelector('.refugios__resumen')?.textContent).toContain(
      '1 refugios disponibles',
    );
    expect(elemento.textContent).toContain(REFUGIO_PRUEBA.nombre);
  });

  it('incrementa el contador local de solicitudes de reserva', async () => {
    const elemento = await cargarRefugios();

    expect(elemento.querySelector('.refugios__reservas')?.textContent).toContain(
      'Solicitudes de reserva: 0',
    );
    expect(elemento.querySelector('.refugios__reservas')?.textContent).toContain(
      'demostración, sin confirmación',
    );

    const boton = Array.from(
      elemento.querySelectorAll<HTMLButtonElement>('app-tarjeta-refugio button'),
    ).find((candidato) => candidato.textContent?.includes('Reservar'));
    expect(boton).toBeDefined();

    boton?.click();
    arnes.detectChanges();

    expect(elemento.querySelector('.refugios__reservas')?.textContent).toContain(
      'Solicitudes de reserva: 1',
    );
  });

  it('muestra el error 500 y recupera la lista al reintentar', async () => {
    const navegacion = arnes.navigateByUrl('/refugios');

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush('fallo', { status: 500, statusText: 'Server Error' });

    await navegacion;
    arnes.detectChanges();

    const elemento = arnes.routeNativeElement as HTMLElement;
    const error = elemento.querySelector('app-mensaje-error');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('No se pudieron cargar los refugios');
    expect(elemento.querySelectorAll('app-tarjeta-refugio')).toHaveLength(0);

    const boton = Array.from(error?.querySelectorAll('button') ?? []).find((candidato) =>
      candidato.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeDefined();

    boton?.click();

    const peticionReintento = await esperarPeticion(http, URL_REFUGIOS);
    peticionReintento.flush([REFUGIO_PRUEBA]);

    await esperarRender(arnes, () => (elemento.textContent ?? '').includes(REFUGIO_PRUEBA.nombre));
    arnes.detectChanges();

    expect(elemento.querySelector('app-mensaje-error')).toBeNull();
    expect(elemento.querySelectorAll('app-tarjeta-refugio')).toHaveLength(1);
    expect(elemento.querySelector('.refugios__resumen')?.textContent).toContain(
      '1 refugios disponibles',
    );
    expect(http.match(URL_REFUGIOS)).toHaveLength(0);
    expect(http.match(URL_SENDEROS)).toHaveLength(0);
  });
});
