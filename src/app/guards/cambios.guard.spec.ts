import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ConCambios, cambiosGuard } from './cambios.guard';

const RUTA = {} as ActivatedRouteSnapshot;
const ESTADO = {} as RouterStateSnapshot;

function componenteConCambios(tieneCambios: boolean): ConCambios {
  return { tieneCambios: () => tieneCambios };
}

describe('cambiosGuard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('permite salir cuando no hay cambios pendientes', () => {
    const confirmar = vi.spyOn(window, 'confirm');

    const resultado = cambiosGuard(componenteConCambios(false), RUTA, ESTADO, ESTADO);

    expect(resultado).toBe(true);
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('pide confirmación cuando hay cambios y permite salir si se acepta', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);

    const resultado = cambiosGuard(componenteConCambios(true), RUTA, ESTADO, ESTADO);

    expect(confirmar).toHaveBeenCalledOnce();
    expect(resultado).toBe(true);
  });

  it('bloquea la salida cuando hay cambios y se cancela', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    const resultado = cambiosGuard(componenteConCambios(true), RUTA, ESTADO, ESTADO);

    expect(resultado).toBe(false);
  });

  it('permite salir si el componente no implementa la comprobación', () => {
    const resultado = cambiosGuard(
      undefined as unknown as ConCambios,
      RUTA,
      ESTADO,
      ESTADO,
    );

    expect(resultado).toBe(true);
  });
});
