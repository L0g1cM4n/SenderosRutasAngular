import { ActivatedRouteSnapshot, Params } from '@angular/router';
import { reintentoOCambioDeRuta } from './reintento';

interface OpcionesInstantanea {
  id?: string;
  reintento?: string;
  otro?: string;
  padre?: ActivatedRouteSnapshot;
}

function instantanea({
  id = 'sendero-prueba',
  reintento,
  otro,
  padre,
}: OpcionesInstantanea = {}): ActivatedRouteSnapshot {
  const params: Params = { id };
  const queryParams: Params = {};

  if (reintento !== undefined) {
    queryParams['reintento'] = reintento;
  }
  if (otro !== undefined) {
    queryParams['otro'] = otro;
  }

  return {
    params,
    queryParams,
    url: [{ path: id, parameters: { id } }],
    parent: padre ?? null,
  } as unknown as ActivatedRouteSnapshot;
}

describe('reintentoOCambioDeRuta', () => {
  it('no reejecuta resolvers cuando solo cambia un query param ajeno al reintento', () => {
    expect(
      reintentoOCambioDeRuta(instantanea({ otro: 'uno' }), instantanea({ otro: 'dos' })),
    ).toBe(false);
  });

  it('reejecuta resolvers cuando aparece el parámetro de reintento', () => {
    expect(reintentoOCambioDeRuta(instantanea(), instantanea({ reintento: '1' }))).toBe(true);
  });

  it('reejecuta resolvers cuando cambia el parámetro de reintento', () => {
    expect(
      reintentoOCambioDeRuta(
        instantanea({ reintento: '1' }),
        instantanea({ reintento: '2' }),
      ),
    ).toBe(true);
  });

  it('no reejecuta resolvers al eliminar el parámetro durante la limpieza', () => {
    expect(reintentoOCambioDeRuta(instantanea({ reintento: '1' }), instantanea())).toBe(false);
  });

  it('reejecuta resolvers al navegar a otro sendero', () => {
    expect(
      reintentoOCambioDeRuta(instantanea({ id: 'sendero-a' }), instantanea({ id: 'sendero-b' })),
    ).toBe(true);
  });

  it('detecta el cambio de identificador en la cadena de rutas padre', () => {
    const padreA = instantanea({ id: 'sendero-a' });
    const padreB = instantanea({ id: 'sendero-b' });
    const hijaA = instantanea({ id: 'resumen', padre: padreA });
    const hijaB = instantanea({ id: 'resumen', padre: padreB });

    expect(reintentoOCambioDeRuta(hijaA, hijaB)).toBe(true);
  });

  it('no reejecuta la ruta hija si el parámetro de reintento es idéntico', () => {
    const padre = instantanea({ reintento: '1' });

    expect(
      reintentoOCambioDeRuta(
        instantanea({ id: 'resumen', reintento: '1', padre }),
        instantanea({ id: 'resumen', reintento: '1', padre }),
      ),
    ).toBe(false);
  });
});
