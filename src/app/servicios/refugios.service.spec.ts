import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { REFUGIO_PRUEBA } from '../pruebas/fixtures';
import { RefugiosService } from './refugios.service';

const URL = 'datos/refugios.json';

describe('RefugiosService', () => {
  let servicio: RefugiosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(RefugiosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('carga los refugios con httpResource y los filtra por sendero', async () => {
    await TestBed.tick();

    const peticiones = http.match(URL);
    expect(peticiones).toHaveLength(1);
    peticiones[0].flush([REFUGIO_PRUEBA]);

    await TestBed.tick();

    expect(servicio.refugios()).toHaveLength(1);
    expect(servicio.obtener(REFUGIO_PRUEBA.id)?.nombre).toBe('Refugio de prueba');
    expect(servicio.porSendero(REFUGIO_PRUEBA.senderoId)).toHaveLength(1);
    expect(servicio.porSendero('otro-sendero')).toHaveLength(0);
    expect(servicio.vacio()).toBe(false);
    expect(servicio.error()).toBeNull();
  });

  it('obtiene un refugio por identificador reutilizando la carga del recurso', async () => {
    const resultado$ = firstValueFrom(servicio.obtenerPorId$(REFUGIO_PRUEBA.id));

    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    await expect(resultado$).resolves.toMatchObject({ id: REFUGIO_PRUEBA.id });
  });

  it('devuelve undefined cuando el refugio no existe', async () => {
    const resultado$ = firstValueFrom(servicio.obtenerPorId$('no-existe'));

    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    await expect(resultado$).resolves.toBeUndefined();
  });

  it('expone una lista vacía segura gracias a defaultValue antes de la primera respuesta', async () => {
    expect(servicio.recurso.status()).toBe('loading');
    expect(servicio.recurso.hasValue()).toBe(true);
    expect(servicio.recurso.value()).toEqual([]);
    expect(servicio.refugios()).toEqual([]);
    expect(() => servicio.refugios()).not.toThrow();

    await TestBed.tick();
    expect(servicio.cargando()).toBe(true);
    expect(servicio.refugios()).toEqual([]);

    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    expect(servicio.recurso.hasValue()).toBe(true);
    expect(servicio.recurso.value()).toHaveLength(1);
    expect(servicio.refugios()).toHaveLength(1);
  });

  it('muestra error y deja la lista vacía cuando el servidor falla', async () => {
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });

    await TestBed.tick();

    expect(servicio.error()).toContain('No se pudieron cargar los refugios');
    expect(servicio.refugios()).toEqual([]);
    expect(servicio.recurso.hasValue()).toBe(false);
    expect(servicio.vacio()).toBe(false);
  });

  it('permite recargar y recupera los refugios tras un error', async () => {
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    expect(servicio.error()).toContain('No se pudieron cargar los refugios');

    servicio.recargar();
    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    expect(servicio.error()).toBeNull();
    expect(servicio.refugios()).toHaveLength(1);
  });

  it('propaga el error HTTP a quien consulta un refugio por identificador', async () => {
    const resultado$ = firstValueFrom(servicio.obtenerPorId$(REFUGIO_PRUEBA.id));

    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();

    await expect(resultado$).rejects.toBeTruthy();
    expect(servicio.error()).toContain('No se pudieron cargar los refugios');
  });
});
