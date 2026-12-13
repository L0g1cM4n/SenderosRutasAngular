import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Refugio } from '../../modelos/refugio';
import { REFUGIO_PRUEBA } from '../../pruebas/fixtures';
import { TarjetaRefugio } from './tarjeta-refugio';

describe('TarjetaRefugio', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaRefugio],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function crear(refugio: Refugio, senderoNombre = '') {
    const fixture = TestBed.createComponent(TarjetaRefugio);
    fixture.componentRef.setInput('refugio', refugio);
    fixture.componentRef.setInput('senderoNombre', senderoNombre);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el nombre, la capacidad, el agua y los servicios del refugio', () => {
    const elemento = crear(REFUGIO_PRUEBA, 'Sendero de prueba').nativeElement as HTMLElement;

    expect(elemento.querySelector('h3')?.textContent).toContain(REFUGIO_PRUEBA.nombre);
    expect(elemento.textContent).toContain('20 plazas');
    expect(elemento.textContent).toContain('Agua potable');
    expect(elemento.textContent).toContain('Camas');
    expect(elemento.textContent).toContain('Cocina equipada');
    expect(elemento.textContent).toContain('Baños');
    expect(elemento.textContent).toContain('Sendero de prueba');
  });

  it('muestra «Sin servicios» cuando el refugio no declara ninguno', () => {
    const elemento = crear({ ...REFUGIO_PRUEBA, servicios: [] })
      .nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Sin servicios');
    expect(elemento.textContent).not.toContain('Camas');
    expect(elemento.textContent).not.toContain('Cocina equipada');
    expect(elemento.textContent).not.toContain('Baños');
  });

  it('muestra el estado de agua cuando el refugio no tiene agua potable', () => {
    const elemento = crear({ ...REFUGIO_PRUEBA, tieneAgua: false }).nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Sin agua');
  });

  it('emite el identificador del refugio al solicitar una reserva', () => {
    const fixture = crear(REFUGIO_PRUEBA);
    const emitidos: string[] = [];
    fixture.componentInstance.reservar.subscribe((id) => emitidos.push(id));

    const boton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.tarjeta-refugio__acciones button',
      ),
    ).find((candidato) => candidato.textContent?.includes('Reservar'));
    expect(boton).toBeDefined();

    boton?.click();

    expect(emitidos).toEqual([REFUGIO_PRUEBA.id]);
  });
});
