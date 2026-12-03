import { TestBed } from '@angular/core/testing';
import { FavoritosService } from './favoritos.service';

const CLAVE = 'senderos.favoritos.v1';

describe('FavoritosService', () => {
  let servicio: FavoritosService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(FavoritosService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('empieza vacío y añade identificadores sin duplicados', () => {
    expect(servicio.vacio()).toBe(true);

    servicio.agregar('canon-viento');
    servicio.agregar('canon-viento');
    servicio.agregar('lago-espejos');

    expect(servicio.total()).toBe(2);
    expect(servicio.esFavorito('canon-viento')).toBe(true);
    expect(servicio.favoritos()).toEqual(['canon-viento', 'lago-espejos']);
  });

  it('alterna, elimina y limpia favoritos', () => {
    servicio.alternar('canon-viento');
    expect(servicio.esFavorito('canon-viento')).toBe(true);

    servicio.alternar('canon-viento');
    expect(servicio.esFavorito('canon-viento')).toBe(false);

    servicio.agregar('bosque-susurros');
    servicio.eliminar('bosque-susurros');
    expect(servicio.vacio()).toBe(true);

    servicio.agregar('cresta-halcones');
    servicio.limpiar();
    expect(servicio.vacio()).toBe(true);
  });

  it('persiste los favoritos en localStorage', () => {
    servicio.agregar('lago-espejos');

    expect(JSON.parse(localStorage.getItem(CLAVE) ?? '[]')).toEqual(['lago-espejos']);
  });

  it('ignora datos corruptos guardados previamente', () => {
    localStorage.setItem(CLAVE, '{esto no es json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const nuevo = TestBed.inject(FavoritosService);

    expect(nuevo.vacio()).toBe(true);
  });
});
