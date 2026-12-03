import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SENDERO_PRUEBA, SENDERO_PRUEBA_2 } from '../pruebas/fixtures';
import { CatalogoService } from './catalogo.service';

const URL = 'datos/senderos.json';

describe('CatalogoService', () => {
  let servicio: CatalogoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(CatalogoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('carga los senderos, activa el indicador y los expone como señales', () => {
    servicio.cargar();

    expect(servicio.cargando()).toBe(true);

    const peticion = http.expectOne(URL);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.total()).toBe(2);
    expect(servicio.destacados()).toHaveLength(2);
    expect(servicio.regiones()).toEqual(['Sierra de Pruebas', 'Valle de Pruebas']);
  });

  it('reutiliza la petición al cargar varias veces', () => {
    servicio.cargar();
    servicio.cargar();

    const peticiones = http.match(URL);
    expect(peticiones).toHaveLength(1);

    peticiones[0].flush([SENDERO_PRUEBA]);
    expect(servicio.total()).toBe(1);
  });

  it('informa de un error de red y deja el catálogo vacío', () => {
    servicio.cargar();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toContain('No se pudieron cargar los senderos');
    expect(servicio.total()).toBe(0);
  });

  it('filtra por texto, dificultad y región', () => {
    servicio.cargar();
    http.expectOne(URL).flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);

    const porTexto = servicio.filtrar({
      texto: 'alto',
      dificultad: 'todas',
      region: '',
      orden: 'nombre',
    });
    expect(porTexto.map((sendero) => sendero.id)).toEqual(['sendero-prueba-2']);

    const porDificultad = servicio.filtrar({
      texto: '',
      dificultad: 'media',
      region: '',
      orden: 'nombre',
    });
    expect(porDificultad.map((sendero) => sendero.id)).toEqual(['sendero-prueba']);

    const porRegion = servicio.filtrar({
      texto: '',
      dificultad: 'todas',
      region: 'Sierra de Pruebas',
      orden: 'nombre',
    });
    expect(porRegion.map((sendero) => sendero.id)).toEqual(['sendero-prueba-2']);
  });

  it('ordena por nombre, distancia, duración, desnivel y dificultad', () => {
    const lista = [SENDERO_PRUEBA, SENDERO_PRUEBA_2];

    expect(servicio.ordenar(lista, 'nombre').map((sendero) => sendero.id)).toEqual([
      'sendero-prueba-2',
      'sendero-prueba',
    ]);
    expect(servicio.ordenar(lista, 'distancia').map((sendero) => sendero.id)).toEqual([
      'sendero-prueba',
      'sendero-prueba-2',
    ]);
    expect(servicio.ordenar(lista, 'duracion').map((sendero) => sendero.id)).toEqual([
      'sendero-prueba',
      'sendero-prueba-2',
    ]);
    expect(servicio.ordenar(lista, 'desnivel').map((sendero) => sendero.id)).toEqual([
      'sendero-prueba-2',
      'sendero-prueba',
    ]);
    expect(servicio.ordenar(lista, 'dificultad').map((sendero) => sendero.id)).toEqual([
      'sendero-prueba-2',
      'sendero-prueba',
    ]);
  });

  it('busca por identificador', () => {
    servicio.cargar();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);

    expect(servicio.obtenerPorId('sendero-prueba')?.nombre).toBe('Sendero de prueba');
    expect(servicio.obtenerPorId('no-existe')).toBeUndefined();
  });
});
