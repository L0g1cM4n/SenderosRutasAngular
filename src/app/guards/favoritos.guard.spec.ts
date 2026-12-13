import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CUENTAS_DEMO } from '../datos/club';
import { AuthService } from '../servicios/auth.service';
import { FavoritosService } from '../servicios/favoritos.service';
import { favoritosGuard } from './favoritos.guard';

const RUTA = {} as ActivatedRouteSnapshot;
const ESTADO = { url: '/favoritos' } as RouterStateSnapshot;
const URL_SENDEROS = 'datos/senderos.json';

async function esperarPeticion(http: HttpTestingController, url: string): Promise<TestRequest> {
  for (let intento = 0; intento < 60; intento++) {
    const [peticion] = http.match(url);
    if (peticion) {
      return peticion;
    }
    await TestBed.tick();
    await new Promise((resolver) => setTimeout(resolver, 0));
  }
  throw new Error(`No se registró ninguna petición a ${url}`);
}

describe('favoritosGuard', () => {
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
    http.verify();
    vi.restoreAllMocks();
  });

  it('permite el paso si hay al menos un favorito, aunque no haya sesión', () => {
    const auth = TestBed.inject(AuthService);
    TestBed.inject(FavoritosService).agregar('sendero-prueba');

    expect(auth.autenticado()).toBe(false);
    expect(TestBed.runInInjectionContext(() => favoritosGuard(RUTA, ESTADO))).toBe(true);
  });

  it('redirige a la lista con aviso si no hay favoritos, incluso con sesión', () => {
    const auth = TestBed.inject(AuthService);
    const cuenta = CUENTAS_DEMO[0];
    auth.iniciarSesion(cuenta.correo, cuenta.clave);

    const resultado = TestBed.runInInjectionContext(() => favoritosGuard(RUTA, ESTADO));

    expect(auth.autenticado()).toBe(true);
    expect(resultado).toBeInstanceOf(UrlTree);
    expect(String(resultado)).toBe('/senderos?aviso=sin-favoritos');
  });

  it('navega de verdad a la lista con aviso cuando no hay favoritos', async () => {
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/favoritos');

    expect(router.url).toBe('/senderos?aviso=sin-favoritos');
    const peticion = await esperarPeticion(http, URL_SENDEROS);
    peticion.flush([]);
    arnes.detectChanges();
    expect(arnes.routeNativeElement?.textContent).toContain(
      'Guarda un sendero para ver tus favoritos',
    );
  });

  it('navega de verdad a favoritos cuando hay alguno guardado', async () => {
    TestBed.inject(FavoritosService).agregar('sendero-prueba');
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/favoritos');

    expect(router.url).toBe('/favoritos');
    const peticion = await esperarPeticion(http, URL_SENDEROS);
    peticion.flush([]);
    arnes.detectChanges();
    expect(arnes.routeNativeElement?.textContent).toContain('Senderos favoritos');
  });
});
