import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../../app.routes';
import { OPINION_PRUEBA, OPINION_PRUEBA_2, SENDERO_PRUEBA } from '../../../pruebas/fixtures';
import { OpinionesService } from '../../../servicios/opiniones.service';

const URL_SENDEROS = 'datos/senderos.json';
const URL_OPINIONES = 'datos/opiniones.json';

async function esperarPeticion(http: HttpTestingController, url: string): Promise<TestRequest> {
  for (let intento = 0; intento < 60; intento++) {
    const [peticion] = http.match((solicitud) => solicitud.url === url);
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

function escribir(elemento: HTMLElement, selector: string, valor: string): void {
  const campo = elemento.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement;
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
}

describe('Opiniones · recurso HTTP por sendero', () => {
  let http: HttpTestingController;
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
    arnes = await RouterTestingHarness.create();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  async function navegarAOpiniones(): Promise<HTMLElement> {
    const navegacion = arnes.navigateByUrl(`/senderos/${SENDERO_PRUEBA.id}/opiniones`);
    const peticionSenderos = await esperarPeticion(http, URL_SENDEROS);
    peticionSenderos.flush([SENDERO_PRUEBA]);
    await navegacion;
    arnes.detectChanges();

    return arnes.fixture.nativeElement as HTMLElement;
  }

  it('solicita las opiniones del sendero activo y las muestra', async () => {
    const raiz = await navegarAOpiniones();

    const peticion = await esperarPeticion(http, URL_OPINIONES);
    expect(peticion.request.params.get('senderoId')).toBe(SENDERO_PRUEBA.id);

    arnes.detectChanges();
    expect(raiz.querySelector('app-indicador-carga')).not.toBeNull();

    peticion.flush([OPINION_PRUEBA, OPINION_PRUEBA_2]);
    await esperarRender(arnes, () => (raiz.textContent ?? '').includes(OPINION_PRUEBA.autor));

    expect(raiz.querySelector('app-mensaje-error')).toBeNull();
    expect(raiz.querySelector('h2')?.textContent).toContain(SENDERO_PRUEBA.nombre);
    expect(raiz.querySelectorAll('.opinion')).toHaveLength(2);
    expect(raiz.querySelector('.opiniones__media')?.textContent).toContain('4.5');
    expect(raiz.textContent).toContain(OPINION_PRUEBA_2.comentario);
  });

  it('muestra el error 500 y recupera las opiniones al reintentar', async () => {
    const raiz = await navegarAOpiniones();

    const peticion = await esperarPeticion(http, URL_OPINIONES);
    peticion.flush('fallo', { status: 500, statusText: 'Server Error' });
    await esperarRender(arnes, () => raiz.querySelector('app-mensaje-error') !== null);

    const error = raiz.querySelector('app-mensaje-error');
    expect(error?.textContent).toContain('No se pudieron cargar las opiniones');

    const boton = Array.from(error?.querySelectorAll('button') ?? []).find((candidato) =>
      candidato.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeDefined();

    boton?.click();

    const peticionReintento = await esperarPeticion(http, URL_OPINIONES);
    peticionReintento.flush([OPINION_PRUEBA]);
    await esperarRender(arnes, () => (raiz.textContent ?? '').includes(OPINION_PRUEBA.autor));

    expect(raiz.querySelector('app-mensaje-error')).toBeNull();
    expect(raiz.querySelectorAll('.opinion')).toHaveLength(1);
    expect(http.match((solicitud) => solicitud.url === URL_OPINIONES)).toHaveLength(0);
  });

  it('rechaza una puntuación decimal y no registra la opinión', async () => {
    const raiz = await navegarAOpiniones();
    const peticion = await esperarPeticion(http, URL_OPINIONES);
    peticion.flush([OPINION_PRUEBA]);
    await esperarRender(arnes, () => raiz.querySelectorAll('.opinion').length === 1);

    const servicio = TestBed.inject(OpinionesService);
    const totalAntes = servicio.total();

    escribir(raiz, '#opinion-autor', 'Ana Montaña');
    escribir(raiz, '#opinion-puntuacion', '2.5');
    escribir(raiz, '#opinion-comentario', 'Una ruta muy bonita para probar.');
    arnes.detectChanges();

    raiz.querySelector('form')?.dispatchEvent(new Event('submit'));
    await arnes.fixture.whenStable();
    arnes.detectChanges();

    const errores = Array.from(raiz.querySelectorAll('.error-campo')).map(
      (nodo) => nodo.textContent ?? '',
    );
    expect(errores.join(' ')).toContain('entero');
    expect(servicio.total()).toBe(totalAntes);
    expect(servicio.porSendero(SENDERO_PRUEBA.id)).toHaveLength(totalAntes);
    expect(raiz.querySelector('.alerta--exito')).toBeNull();
  });

  it('registra una opinión con puntuación entera válida', async () => {
    const raiz = await navegarAOpiniones();
    const peticion = await esperarPeticion(http, URL_OPINIONES);
    peticion.flush([]);
    await esperarRender(arnes, () => raiz.querySelector('app-estado-vacio') !== null);

    const servicio = TestBed.inject(OpinionesService);

    escribir(raiz, '#opinion-autor', 'Ana Montaña');
    escribir(raiz, '#opinion-puntuacion', '3');
    escribir(raiz, '#opinion-comentario', 'Una ruta muy bonita para probar.');
    arnes.detectChanges();

    raiz.querySelector('form')?.dispatchEvent(new Event('submit'));
    await arnes.fixture.whenStable();
    arnes.detectChanges();

    const nuevas = servicio
      .porSendero(SENDERO_PRUEBA.id)
      .filter((opinion) => opinion.autor === 'Ana Montaña');

    expect(nuevas).toHaveLength(1);
    expect(nuevas[0].puntuacion).toBe(3);
    expect(raiz.querySelector('.alerta--exito')?.textContent).toContain('Gracias');
  });
});
