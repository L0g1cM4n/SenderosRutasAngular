import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { Refugio } from '../modelos/refugio';
import { REFUGIO_PRUEBA } from '../pruebas/fixtures';
import { RefugiosService } from '../servicios/refugios.service';
import { refugioResolver } from './refugio.resolver';

const URL = 'datos/refugios.json';

function rutaConId(id: string): ActivatedRouteSnapshot {
  return { paramMap: convertToParamMap({ id }) } as unknown as ActivatedRouteSnapshot;
}

const ESTADO = {} as RouterStateSnapshot;

describe('refugioResolver', () => {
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

  it('resuelve el refugio solicitado', async () => {
    const observable$ = TestBed.runInInjectionContext(() =>
      refugioResolver(rutaConId(REFUGIO_PRUEBA.id), ESTADO),
    ) as Observable<Refugio | RedirectCommand | null>;
    const resultado$ = firstValueFrom(observable$);

    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    const resultado = await resultado$;
    expect((resultado as Refugio).id).toBe(REFUGIO_PRUEBA.id);
  });

  it('redirige al listado cuando el refugio no existe', async () => {
    const observable$ = TestBed.runInInjectionContext(() =>
      refugioResolver(rutaConId('no-existe'), ESTADO),
    ) as Observable<Refugio | RedirectCommand | null>;
    const resultado$ = firstValueFrom(observable$);

    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    const resultado = await resultado$;
    expect(resultado).toBeInstanceOf(RedirectCommand);
    expect(String((resultado as RedirectCommand).redirectTo)).toContain('/refugios');
  });

  it('devuelve null ante un error HTTP para que la vista muestre el error', async () => {
    const observable$ = TestBed.runInInjectionContext(() =>
      refugioResolver(rutaConId(REFUGIO_PRUEBA.id), ESTADO),
    ) as Observable<Refugio | RedirectCommand | null>;
    const resultado$ = firstValueFrom(observable$);

    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();

    await expect(resultado$).resolves.toBeNull();
    expect(TestBed.inject(RefugiosService).error()).toContain(
      'No se pudieron cargar los refugios',
    );
  });

  it('reintenta la carga y resuelve el refugio tras un error HTTP', async () => {
    const primera$ = firstValueFrom(
      TestBed.runInInjectionContext(() =>
        refugioResolver(rutaConId(REFUGIO_PRUEBA.id), ESTADO),
      ) as Observable<Refugio | RedirectCommand | null>,
    );

    await TestBed.tick();
    http.expectOne(URL).flush('fallo', { status: 500, statusText: 'Server Error' });
    await TestBed.tick();
    await expect(primera$).resolves.toBeNull();

    const segunda$ = firstValueFrom(
      TestBed.runInInjectionContext(() =>
        refugioResolver(rutaConId(REFUGIO_PRUEBA.id), ESTADO),
      ) as Observable<Refugio | RedirectCommand | null>,
    );

    await TestBed.tick();
    http.expectOne(URL).flush([REFUGIO_PRUEBA]);
    await TestBed.tick();

    const resultado = await segunda$;
    expect((resultado as Refugio).id).toBe(REFUGIO_PRUEBA.id);
    expect(TestBed.inject(RefugiosService).error()).toBeNull();
  });
});
