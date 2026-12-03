import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  Router,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable } from 'rxjs';
import { Refugio } from '../modelos/refugio';
import { REFUGIO_PRUEBA } from '../pruebas/fixtures';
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
    TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
  });

  it('resuelve el refugio solicitado', () => {
    let resultado: Refugio | RedirectCommand | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      refugioResolver(rutaConId(REFUGIO_PRUEBA.id), ESTADO),
    ) as Observable<Refugio | RedirectCommand>;

    observable$.subscribe((refugio) => {
      resultado = refugio;
    });

    for (const peticion of http.match(URL)) {
      peticion.flush([REFUGIO_PRUEBA]);
    }

    expect(resultado).toBeInstanceOf(Object);
    expect((resultado as Refugio).id).toBe(REFUGIO_PRUEBA.id);
  });

  it('redirige al listado cuando el refugio no existe', () => {
    let resultado: Refugio | RedirectCommand | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      refugioResolver(rutaConId('no-existe'), ESTADO),
    ) as Observable<Refugio | RedirectCommand>;

    observable$.subscribe((refugio) => {
      resultado = refugio;
    });

    for (const peticion of http.match(URL)) {
      peticion.flush([REFUGIO_PRUEBA]);
    }

    expect(resultado).toBeInstanceOf(RedirectCommand);
    expect(String((resultado as RedirectCommand).redirectTo)).toContain('/refugios');
  });
});
