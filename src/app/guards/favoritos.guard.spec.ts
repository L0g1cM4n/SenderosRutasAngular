import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { CUENTAS_DEMO } from '../datos/club';
import { AuthService } from '../servicios/auth.service';
import { favoritosGuard } from './favoritos.guard';

const RUTA = {} as ActivatedRouteSnapshot;
const ESTADO = { url: '/favoritos' } as RouterStateSnapshot;

describe('favoritosGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('permite el paso con sesión iniciada', () => {
    const auth = TestBed.inject(AuthService);
    const cuenta = CUENTAS_DEMO[0];
    auth.iniciarSesion(cuenta.correo, cuenta.clave);

    expect(TestBed.runInInjectionContext(() => favoritosGuard(RUTA, ESTADO))).toBe(true);
  });

  it('redirige al login indicando el motivo favoritos', () => {
    TestBed.inject(Router);
    TestBed.inject(AuthService);

    const resultado = TestBed.runInInjectionContext(() => favoritosGuard(RUTA, ESTADO));

    expect(resultado).toBeInstanceOf(UrlTree);
    expect(String(resultado)).toContain('motivo=favoritos');
    expect(String(resultado)).toContain('returnUrl');
  });
});
