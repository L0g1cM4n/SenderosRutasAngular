import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable } from 'rxjs';
import { Sendero } from '../modelos/sendero';
import { SENDERO_PRUEBA } from '../pruebas/fixtures';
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

  it('resuelve el sendero solicitado', () => {
    let resultado: Sendero | null | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId(SENDERO_PRUEBA.id), ESTADO),
    ) as Observable<Sendero | null>;

    observable$.subscribe((sendero) => {
      resultado = sendero;
    });
    http.expectOne(URL).flush([SENDERO_PRUEBA]);

    expect(resultado?.id).toBe(SENDERO_PRUEBA.id);
  });

  it('devuelve null cuando el sendero no existe', () => {
    let resultado: Sendero | null | undefined;

    const observable$ = TestBed.runInInjectionContext(() =>
      senderoResolver(rutaConId('no-existe'), ESTADO),
    ) as Observable<Sendero | null>;

    observable$.subscribe((sendero) => {
      resultado = sendero;
    });
    http.expectOne(URL).flush([SENDERO_PRUEBA]);

    expect(resultado).toBeNull();
  });
});
