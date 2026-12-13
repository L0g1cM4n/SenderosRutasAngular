import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { REFUGIO_PRUEBA, SENDERO_PRUEBA, SENDERO_PRUEBA_2 } from '../../pruebas/fixtures';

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

describe('Inicio', () => {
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

  async function cargarInicio(): Promise<HTMLElement> {
    const navegacion = arnes.navigateByUrl('/');

    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);

    const peticionRefugios = await esperarPeticion(http, URL_REFUGIOS);
    peticionRefugios.flush([REFUGIO_PRUEBA]);

    await navegacion;
    arnes.detectChanges();
    await TestBed.tick();
    arnes.detectChanges();

    return arnes.routeNativeElement as HTMLElement;
  }

  it('muestra los totales reales de senderos y refugios en el hero', async () => {
    const elemento = await cargarInicio();
    const datos = elemento.querySelectorAll('.hero__datos li');

    expect(datos).toHaveLength(4);
    expect(datos[0].querySelector('strong')?.textContent?.trim()).toBe('2');
    expect(datos[0].textContent).toContain('rutas señalizadas');
    expect(datos[1].querySelector('strong')?.textContent?.trim()).toBe('1');
    expect(datos[1].textContent).toContain('refugios del club');
  });

  it('incrementa el contador de solicitudes de reserva al pulsar Reservar', async () => {
    const elemento = await cargarInicio();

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
});
