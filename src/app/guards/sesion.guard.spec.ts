import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CUENTAS_DEMO } from '../datos/club';
import { AuthService } from '../servicios/auth.service';
import { sesionGuard } from './sesion.guard';

const RUTA = {} as ActivatedRouteSnapshot;
const ESTADO = { url: '/admin' } as RouterStateSnapshot;

describe('sesionGuard', () => {
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('permite el paso cuando hay sesión iniciada', () => {
    const auth = TestBed.inject(AuthService);
    const cuenta = CUENTAS_DEMO[0];
    auth.iniciarSesion(cuenta.correo, cuenta.clave);

    const resultado = TestBed.runInInjectionContext(() => sesionGuard(RUTA, ESTADO));

    expect(resultado).toBe(true);
  });

  it('redirige al login con returnUrl cuando no hay sesión', () => {
    TestBed.inject(AuthService);

    const resultado = TestBed.runInInjectionContext(() => sesionGuard(RUTA, ESTADO));

    expect(resultado).toBeInstanceOf(UrlTree);
    expect(String(resultado)).toContain('/login');
    expect(String(resultado)).toContain('returnUrl=%2Fadmin');
  });

  it('navega al login y conserva /admin como destino de regreso', async () => {
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/admin');

    expect(router.url).toBe('/login?returnUrl=%2Fadmin');
  });

  it('carga el panel de guías cuando la sesión está activa', async () => {
    const auth = TestBed.inject(AuthService);
    const cuenta = CUENTAS_DEMO[1];
    auth.iniciarSesion(cuenta.correo, cuenta.clave);
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/admin');
    arnes.detectChanges();

    expect(router.url).toBe('/admin');
    expect(arnes.routeNativeElement?.textContent).toContain('Panel de guías');
  });
});
