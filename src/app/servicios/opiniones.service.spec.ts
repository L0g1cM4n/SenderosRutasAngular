import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OPINION_PRUEBA, OPINION_PRUEBA_2, SENDERO_PRUEBA } from '../pruebas/fixtures';
import { OpinionesService } from './opiniones.service';

const URL = 'datos/opiniones.json';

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

  it('carga las opiniones una sola vez', () => {
    servicio.cargar();
    servicio.cargar();

    const peticiones = http.match(URL);
    expect(peticiones).toHaveLength(1);
    peticiones[0].flush([OPINION_PRUEBA, OPINION_PRUEBA_2]);

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.total()).toBe(2);
  });

  it('informa de un error de carga', () => {
    servicio.cargar();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toContain('No se pudieron cargar las opiniones');
    expect(servicio.total()).toBe(0);
  });

  it('filtra por sendero, ordena por fecha y calcula la media', () => {
    servicio.cargar();
    http
      .expectOne(URL)
      .flush([
        OPINION_PRUEBA,
        OPINION_PRUEBA_2,
        { ...OPINION_PRUEBA, id: 'otro', senderoId: 'otro-sendero', puntuacion: 1 },
      ]);

    const opiniones = servicio.porSendero(SENDERO_PRUEBA.id);

    expect(opiniones.map((opinion) => opinion.id)).toEqual([
      'opinion-prueba-2',
      'opinion-prueba',
    ]);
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
});
