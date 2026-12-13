import { TestBed } from '@angular/core/testing';
import { RecientesService } from './recientes.service';

const CLAVE = 'senderos.recientes.v1';

describe('RecientesService', () => {
  let servicio: RecientesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(RecientesService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('registra rutas sin duplicados y las mueve al principio', () => {
    servicio.registrar('canon-viento');
    servicio.registrar('lago-espejos');
    servicio.registrar('canon-viento');

    expect(servicio.ids()).toEqual(['canon-viento', 'lago-espejos']);
  });

  it('conserva como máximo tres rutas recientes sin repetir', () => {
    for (const id of ['a', 'b', 'c', 'a', 'd']) {
      servicio.registrar(id);
    }

    expect(servicio.ids()).toHaveLength(3);
    expect(servicio.ids()).toEqual(['d', 'a', 'c']);
    expect(JSON.parse(localStorage.getItem(CLAVE) ?? '[]')).toEqual(servicio.ids());
  });

  it('limpia el historial', () => {
    servicio.registrar('canon-viento');
    servicio.limpiar();

    expect(servicio.total()).toBe(0);
    expect(localStorage.getItem(CLAVE)).toBe('[]');
  });
});
