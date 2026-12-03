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

  it('conserva como máximo cinco rutas recientes', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) {
      servicio.registrar(id);
    }

    expect(servicio.ids()).toHaveLength(5);
    expect(servicio.ids()).toEqual(['f', 'e', 'd', 'c', 'b']);
    expect(JSON.parse(localStorage.getItem(CLAVE) ?? '[]')).toEqual(servicio.ids());
  });

  it('limpia el historial', () => {
    servicio.registrar('canon-viento');
    servicio.limpiar();

    expect(servicio.total()).toBe(0);
    expect(localStorage.getItem(CLAVE)).toBe('[]');
  });
});
