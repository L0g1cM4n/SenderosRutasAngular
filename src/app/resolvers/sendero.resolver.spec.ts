import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable } from 'rxjs';
import { Sendero } from '../modelos/sendero';
import { SENDERO_PRUEBA } from '../pruebas/fixtures';
import { CatalogoService } from '../servicios/catalogo.service';
import { senderoResolver } from './sendero.resolver';

const URL = 'datos/senderos.json';

function rutaConId(id: string): ActivatedRouteSnapshot {
  return { paramMap: convertToParamMap({ id }) } as unknown as ActivatedRouteSnapshot;
}

const ESTADO = {} as RouterStateSnapshot;

describe('senderoResolver', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('resuelve el sendero solicitado', async () => {
    let resultado: Sendero | RedirectCommand | null | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId(SENDERO_PRUEBA.id), ESTADO),
    ) as Observable<Sendero | RedirectCommand | null>;

    observable$.subscribe((sendero) => {
      resultado = sendero;
    });
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();
    await TestBed.tick();

    expect((resultado as Sendero).id).toBe(SENDERO_PRUEBA.id);
  });

  it('redirige a no encontrado cuando el identificador no existe', async () => {
    let resultado: Sendero | RedirectCommand | null | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId('no-existe'), ESTADO),
    ) as Observable<Sendero | RedirectCommand | null>;

    observable$.subscribe((sendero) => {
      resultado = sendero;
    });
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();
    await TestBed.tick();

    expect(resultado).toBeInstanceOf(RedirectCommand);
    expect(String((resultado as RedirectCommand).redirectTo)).toContain('/no-encontrado');
  });

  it('devuelve null ante un error HTTP para que la vista muestre el error', async () => {
    let resultado: Sendero | RedirectCommand | null | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId(SENDERO_PRUEBA.id), ESTADO),
    ) as Observable<Sendero | RedirectCommand | null>;

    observable$.subscribe((sendero) => {
      resultado = sendero;
    });
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    await TestBed.tick();

    expect(resultado).toBeNull();
    expect(TestBed.inject(CatalogoService).error()).toContain('No se pudieron cargar los senderos');
  });

  it('reintenta la carga y resuelve el sendero tras un error HTTP', async () => {
    let primero: Sendero | RedirectCommand | null | undefined;

    const primera$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId(SENDERO_PRUEBA.id), ESTADO),
    ) as Observable<Sendero | RedirectCommand | null>;
    primera$.subscribe((sendero) => {
      primero = sendero;
    });
    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    await TestBed.tick();
    expect(primero).toBeNull();

    let segundo: Sendero | RedirectCommand | null | undefined;

    const segunda$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId(SENDERO_PRUEBA.id), ESTADO),
    ) as Observable<Sendero | RedirectCommand | null>;
    segunda$.subscribe((sendero) => {
      segundo = sendero;
    });
    await TestBed.tick();
    http.expectOne(URL).flush([SENDERO_PRUEBA]);
    await TestBed.tick();
    await TestBed.tick();

    expect((segundo as Sendero).id).toBe(SENDERO_PRUEBA.id);
    expect(TestBed.inject(CatalogoService).error()).toBeNull();
  });
});
