import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Sendero } from '../modelos/sendero';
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

  it('permanece idle hasta que se solicita la carga', () => {
    expect(servicio.recurso.status()).toBe('idle');
    expect(servicio.cargando()).toBe(false);
    expect(servicio.senderos()).toEqual([]);
    expect(servicio.total()).toBe(0);
  });

  it('carga los senderos, activa el indicador y los expone como señales', async () => {
    servicio.cargar();
    await TestBed.tick();

    expect(servicio.cargando()).toBe(true);

    const peticion = http.expectOne(URL);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.recurso.hasValue()).toBe(true);
    expect(servicio.total()).toBe(2);
    expect(servicio.destacados()).toHaveLength(2);
    expect(servicio.regiones()).toEqual(['Sierra de Pruebas', 'Valle de Pruebas']);
  });

  it('reutiliza la petición al cargar varias veces', async () => {
    servicio.cargar();
    servicio.cargar();
    await TestBed.tick();

    const peticiones = http.match(URL);
    expect(peticiones).toHaveLength(1);

    peticiones[0].flush([SENDERO_PRUEBA]);
    await TestBed.tick();
    expect(servicio.total()).toBe(1);
  });

  it('informa de un error de red y deja el catálogo vacío', async () => {
    servicio.cargar();
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toContain('No se pudieron cargar los senderos');
    expect(servicio.total()).toBe(0);
    expect(servicio.recurso.hasValue()).toBe(false);
  });

  it('permite reintentar y recupera el catálogo tras un error', async () => {
    servicio.cargar();
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    expect(servicio.error()).toContain('No se pudieron cargar los senderos');

    servicio.recargar();
    await TestBed.tick();
    expect(servicio.cargando()).toBe(true);
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();

    expect(servicio.cargando()).toBe(false);
    expect(servicio.error()).toBeNull();
    expect(servicio.total()).toBe(1);
  });

  it('activa la carga al consultar un sendero desde el estado idle', async () => {
    const resultado$ = firstValueFrom(servicio.obtenerPorId$(SENDERO_PRUEBA.id));

    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();

    await expect(resultado$).resolves.toMatchObject({ id: SENDERO_PRUEBA.id });
  });

  it('no emite un resultado hasta que el recurso termina de cargar', async () => {
    let resultado: Sendero | undefined;
    let emitido = false;

    servicio.obtenerPorId$(SENDERO_PRUEBA.id).subscribe((sendero) => {
      emitido = true;
      resultado = sendero;
    });

    await TestBed.tick();
    expect(servicio.cargando()).toBe(true);
    expect(emitido).toBe(false);

    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();
    await TestBed.tick();

    expect(emitido).toBe(true);
    expect(resultado?.id).toBe(SENDERO_PRUEBA.id);
  });

  it('resuelve un sendero ya cargado sin repetir la petición', async () => {
    servicio.cargar();
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await TestBed.tick();

    const resultado$ = firstValueFrom(servicio.obtenerPorId$(SENDERO_PRUEBA_2.id));
    await TestBed.tick();

    await expect(resultado$).resolves.toMatchObject({ id: SENDERO_PRUEBA_2.id });
    expect(http.match(URL)).toHaveLength(0);
  });

  it('propaga el error HTTP a quien consulta un sendero por identificador', async () => {
    let error: unknown;

    servicio.obtenerPorId$(SENDERO_PRUEBA.id).subscribe({
      error: (fallo) => {
        error = fallo;
      },
    });
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    await TestBed.tick();

    expect(error).toBeTruthy();
    expect(servicio.error()).toContain('No se pudieron cargar los senderos');
  });

  it('reintenta al consultar por identificador después de un error', async () => {
    const primera$ = firstValueFrom(servicio.obtenerPorId$(SENDERO_PRUEBA.id));

    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    await expect(primera$).rejects.toBeTruthy();

    const segunda$ = firstValueFrom(servicio.obtenerPorId$(SENDERO_PRUEBA.id));

    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();

    await expect(segunda$).resolves.toMatchObject({ id: SENDERO_PRUEBA.id });
    expect(servicio.error()).toBeNull();
  });

  it('filtra por texto, dificultad y región', async () => {
    servicio.cargar();
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA, SENDERO_PRUEBA_2]);
    await TestBed.tick();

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

  it('busca por identificador', async () => {
    servicio.cargar();
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();

    expect(servicio.obtenerPorId('sendero-prueba')?.nombre).toBe('Sendero de prueba');
    expect(servicio.obtenerPorId('no-existe')).toBeUndefined();
  });
});
