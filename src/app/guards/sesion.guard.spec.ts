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
import { sesionGuard } from './sesion.guard';

const RUTA = {} as ActivatedRouteSnapshot;
const ESTADO = { url: '/favoritos' } as RouterStateSnapshot;

describe('sesionGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('permite el paso cuando hay sesión iniciada', () => {
    const auth = TestBed.inject(AuthService);
    const cuenta = CUENTAS_DEMO[0];
    auth.iniciarSesion(cuenta.correo, cuenta.clave);

    const resultado = TestBed.runInInjectionContext(() => sesionGuard(RUTA, ESTADO));

    expect(resultado).toBe(true);
  });

  it('redirige al login con returnUrl cuando no hay sesión', () => {
    TestBed.inject(Router);
    TestBed.inject(AuthService);

    const resultado = TestBed.runInInjectionContext(() => sesionGuard(RUTA, ESTADO));

    expect(resultado).toBeInstanceOf(UrlTree);
    expect(String(resultado)).toContain('/login');
    expect(String(resultado)).toContain('returnUrl');
  });
});
