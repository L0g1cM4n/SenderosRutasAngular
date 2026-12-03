import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { ConfigService } from '../servicios/config.service';
import { betaGuard } from './beta.guard';

const RUTA = {} as Route;

describe('betaGuard', () => {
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
});
