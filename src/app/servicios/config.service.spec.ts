import { TestBed } from '@angular/core/testing';
import { ConfigService } from './config.service';

describe('ConfigService', () => {
  it('activa, desactiva y alterna la beta', () => {
    const servicio = TestBed.inject(ConfigService);

    expect(servicio.beta()).toBe(false);

    servicio.activarBeta();
    expect(servicio.beta()).toBe(true);

    servicio.desactivarBeta();
    expect(servicio.beta()).toBe(false);

    servicio.alternarBeta();
    expect(servicio.beta()).toBe(true);

    servicio.alternarBeta();
    expect(servicio.beta()).toBe(false);
  });
});
