import { TestBed } from '@angular/core/testing';
import { Route, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { AuthService } from '../servicios/auth.service';
import { ConfigService } from '../servicios/config.service';
import { betaGuard } from './beta.guard';

const RUTA = {} as Route;

describe('betaGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('no coincide con la ruta si la beta está desactivada', () => {
    const config = TestBed.inject(ConfigService);
    config.desactivarBeta();

    expect(
      TestBed.runInInjectionContext(() =>
        betaGuard(RUTA, [], {} as Parameters<typeof betaGuard>[2]),
      ),
    ).toBe(false);
  });

  it('coincide con la ruta si la beta está activada', () => {
    const config = TestBed.inject(ConfigService);
    config.activarBeta();

    expect(
      TestBed.runInInjectionContext(() =>
        betaGuard(RUTA, [], {} as Parameters<typeof betaGuard>[2]),
      ),
    ).toBe(true);
  });

  it('sin beta, /mapa-3d termina en la página 404', async () => {
    TestBed.inject(ConfigService).desactivarBeta();
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/mapa-3d');
    arnes.detectChanges();

    const texto = arnes.routeNativeElement?.textContent ?? '';
    expect(texto).toContain('404');
    expect(texto).toContain('vista beta');
  });

  it('con beta, /mapa-3d muestra el mapa sin exigir sesión', async () => {
    TestBed.inject(ConfigService).activarBeta();
    const auth = TestBed.inject(AuthService);
    const arnes = await RouterTestingHarness.create();

    await arnes.navigateByUrl('/mapa-3d');
    arnes.detectChanges();

    expect(auth.autenticado()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/mapa-3d');
    expect(arnes.routeNativeElement?.textContent).toContain('Mapa 3D del club');
  });
});
