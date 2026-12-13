import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OPINION_PRUEBA, OPINION_PRUEBA_2, SENDERO_PRUEBA } from '../pruebas/fixtures';
import { fechaLocalISO } from '../utilidades/fecha-local';
import { OpinionesService } from './opiniones.service';

const URL = 'datos/opiniones.json';

function peticiones(http: HttpTestingController) {
  return http.match((peticion) => peticion.url === URL);
}

async function esperarPeticion(http: HttpTestingController) {
  for (let intento = 0; intento < 60; intento++) {
    const [peticion] = peticiones(http);
    if (peticion) {
      return peticion;
    }
    await TestBed.tick();
    await new Promise((resolver) => setTimeout(resolver, 0));
  }
  throw new Error(`No se registró ninguna petición a ${URL}`);
}

describe('OpinionesService', () => {
  let servicio: OpinionesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(OpinionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('permanece idle hasta que se indica un sendero', () => {
    expect(servicio.recurso.status()).toBe('idle');
    expect(servicio.cargando()).toBe(false);
    expect(servicio.opiniones()).toEqual([]);
    expect(servicio.error()).toBeNull();
    expect(peticiones(http)).toHaveLength(0);
  });

  it('carga las opiniones una sola vez por sendero', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();

    const encontradas = peticiones(http);
    expect(encontradas).toHaveLength(1);
    expect(encontradas[0].request.params.get('senderoId')).toBe(SENDERO_PRUEBA.id);

    encontradas[0].flush([OPINION_PRUEBA, OPINION_PRUEBA_2]);
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.recurso.hasValue()).toBe(true);
    expect(servicio.total()).toBe(2);
  });

  it('genera una petición nueva al cambiar de sendero', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();
    (await esperarPeticion(http)).flush([OPINION_PRUEBA]);
    await TestBed.tick();

    servicio.cargar('otro-sendero');
    await TestBed.tick();

    const peticion = await esperarPeticion(http);
    expect(peticion.request.params.get('senderoId')).toBe('otro-sendero');
    peticion.flush([{ ...OPINION_PRUEBA, id: 'otro', senderoId: 'otro-sendero', puntuacion: 1 }]);
    await TestBed.tick();

    expect(servicio.porSendero(SENDERO_PRUEBA.id)).toHaveLength(0);
    expect(servicio.porSendero('otro-sendero').map((opinion) => opinion.id)).toEqual(['otro']);
  });

  it('informa de un error de carga', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();
    (await esperarPeticion(http)).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toContain('No se pudieron cargar las opiniones');
    expect(servicio.total()).toBe(0);
    expect(servicio.recurso.hasValue()).toBe(false);
  });

  it('permite recargar y recupera las opiniones tras un error', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();
    (await esperarPeticion(http)).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    expect(servicio.error()).toContain('No se pudieron cargar las opiniones');

    servicio.recargar();
    await TestBed.tick();
    expect(servicio.cargando()).toBe(true);
    (await esperarPeticion(http)).flush([OPINION_PRUEBA]);
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.total()).toBe(1);
  });

  it('filtra por sendero, ordena por fecha y calcula la media', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();
    (await esperarPeticion(http)).flush([
      OPINION_PRUEBA,
      OPINION_PRUEBA_2,
      { ...OPINION_PRUEBA, id: 'otro', senderoId: 'otro-sendero', puntuacion: 1 },
    ]);
    await TestBed.tick();

    const opiniones = servicio.porSendero(SENDERO_PRUEBA.id);

    expect(opiniones.map((opinion) => opinion.id)).toEqual(['opinion-prueba-2', 'opinion-prueba']);
    expect(servicio.promedio(SENDERO_PRUEBA.id)).toBe(4.5);
    expect(servicio.promedio('sin-opiniones')).toBe(0);
  });

  it('agrega una opinión local con fecha actual y datos limpios', () => {
    const opinion = servicio.agregar({
      autor: '  Ana  ',
      puntuacion: 5,
      comentario: '  Ruta magnífica para probar.  ',
      senderoId: SENDERO_PRUEBA.id,
    });

    expect(opinion.id).toMatch(/^op-local-/);
    expect(opinion.autor).toBe('Ana');
    expect(opinion.comentario).toBe('Ruta magnífica para probar.');
    expect(opinion.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(servicio.total()).toBe(1);
    expect(servicio.porSendero(SENDERO_PRUEBA.id)).toHaveLength(1);
  });

  it('registra las opiniones locales con la fecha local', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 23, 30));

    try {
      const opinion = servicio.agregar({
        autor: 'Ana',
        puntuacion: 4,
        comentario: 'Opinión registrada al final del día local.',
        senderoId: SENDERO_PRUEBA.id,
      });

      expect(opinion.fecha).toBe('2026-01-05');
      expect(opinion.fecha).toBe(fechaLocalISO());
    } finally {
      vi.useRealTimers();
    }
  });

  it('combina opiniones remotas y locales sin mezclar senderos ni duplicar', async () => {
    servicio.cargar(SENDERO_PRUEBA.id);
    await TestBed.tick();
    (await esperarPeticion(http)).flush([OPINION_PRUEBA, OPINION_PRUEBA_2]);
    await TestBed.tick();

    const local = servicio.agregar({
      autor: 'Ana',
      puntuacion: 3,
      comentario: 'Opinión local para probar la media combinada.',
      senderoId: SENDERO_PRUEBA.id,
    });
    servicio.agregar({
      autor: 'Luis',
      puntuacion: 1,
      comentario: 'Opinión local de otro sendero distinto.',
      senderoId: 'otro-sendero',
    });

    expect(servicio.total()).toBe(4);
    expect(servicio.porSendero(SENDERO_PRUEBA.id).map((opinion) => opinion.id)).toContain(local.id);
    expect(servicio.porSendero(SENDERO_PRUEBA.id)).toHaveLength(3);
    expect(servicio.porSendero('otro-sendero')).toHaveLength(1);
    expect(servicio.promedio(SENDERO_PRUEBA.id)).toBe(4);
    expect(servicio.promedio('otro-sendero')).toBe(1);
  });
});
