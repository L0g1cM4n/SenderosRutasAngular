import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { REFUGIO_PRUEBA } from '../pruebas/fixtures';
import { Refugio } from '../modelos/refugio';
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

  it('obtiene un refugio por identificador mediante HTTP', () => {
    let resultado: Refugio | undefined;

    servicio.obtenerPorId$(REFUGIO_PRUEBA.id).subscribe((refugio) => {
      resultado = refugio;
    });

    const peticiones = http.match(URL);
    expect(peticiones.length).toBeGreaterThan(0);
    for (const peticion of peticiones) {
      peticion.flush([REFUGIO_PRUEBA]);
    }

    expect(resultado?.id).toBe(REFUGIO_PRUEBA.id);
  });

  it('devuelve undefined cuando el refugio no existe', () => {
    let resultado: Refugio | undefined = REFUGIO_PRUEBA;

    servicio.obtenerPorId$('no-existe').subscribe((refugio) => {
      resultado = refugio;
    });

    const peticiones = http.match(URL);
    for (const peticion of peticiones) {
      peticion.flush([REFUGIO_PRUEBA]);
    }

    expect(resultado).toBeUndefined();
  });
});
