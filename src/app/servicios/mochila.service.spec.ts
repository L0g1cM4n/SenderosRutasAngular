import { TestBed } from '@angular/core/testing';
import { MochilaService } from './mochila.service';

describe('MochilaService', () => {
  let servicio: MochilaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(MochilaService);
  });

  it('se provee con @Service() como instancia única en la raíz', () => {
    expect(TestBed.inject(MochilaService)).toBe(servicio);
  });

  it('añade objetos limpios y evita duplicados o vacíos', () => {
    servicio.agregar('  Agua  ');
    servicio.agregar('Agua');
    servicio.agregar('   ');

    expect(servicio.total()).toBe(1);
    expect(servicio.objetos()).toEqual([{ nombre: 'Agua', listo: false }]);
    expect(servicio.faltan()).toBe(1);
  });

  it('marca y desmarca objetos, los quita y reinicia la mochila', () => {
    servicio.agregar('Agua');
    servicio.agregar('Frontal');

    servicio.marcar('Agua');
    expect(servicio.objetos().find((objeto) => objeto.nombre === 'Agua')?.listo).toBe(true);
    expect(servicio.faltan()).toBe(1);

    servicio.marcar('Agua');
    expect(servicio.faltan()).toBe(2);

    servicio.quitar('Frontal');
    expect(servicio.total()).toBe(1);

    servicio.reiniciar();
    expect(servicio.total()).toBe(0);
    expect(servicio.faltan()).toBe(0);
  });
});
