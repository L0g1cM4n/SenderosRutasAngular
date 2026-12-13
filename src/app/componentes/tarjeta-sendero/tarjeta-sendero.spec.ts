import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { SENDERO_PRUEBA, SENDERO_PRUEBA_2 } from '../../pruebas/fixtures';
import { TarjetaSendero } from './tarjeta-sendero';

describe('TarjetaSendero', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaSendero],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function crear(sendero: Sendero, favorito = false) {
    const fixture = TestBed.createComponent(TarjetaSendero);
    fixture.componentRef.setInput('sendero', sendero);
    fixture.componentRef.setInput('favorito', favorito);
    fixture.detectChanges();
    return fixture;
  }

  function dificultad(dificultadSendero: Sendero['dificultad']): HTMLElement {
    const fixture = crear({ ...SENDERO_PRUEBA, dificultad: dificultadSendero });
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la etiqueta de cada dificultad con un @switch exhaustivo', () => {
    const baja = dificultad('baja');
    const media = dificultad('media');
    const alta = dificultad('alta');

    expect(baja.querySelector('.tarjeta-sendero__dificultad')?.textContent).toContain('Baja');
    expect(media.querySelector('.tarjeta-sendero__dificultad')?.textContent).toContain('Media');
    expect(alta.querySelector('.tarjeta-sendero__dificultad')?.textContent).toContain('Alta');
    expect(baja.textContent).not.toContain('never');
    expect(media.textContent).not.toContain('never');
    expect(alta.textContent).not.toContain('never');
  });

  it('muestra la insignia de distancia calculada a partir del kilómetro del sendero', () => {
    const elemento = crear(SENDERO_PRUEBA).nativeElement as HTMLElement;

    expect(elemento.querySelector('app-insignia-distancia')?.textContent).toContain(
      'Media · 8.5 km',
    );
  });

  it('emite el identificador del sendero al alternar el favorito', () => {
    const fixture = crear(SENDERO_PRUEBA, true);
    const emitidos: string[] = [];
    fixture.componentInstance.alternarFavorito.subscribe((id) => emitidos.push(id));

    const boton = (fixture.nativeElement as HTMLElement).querySelector(
      '.tarjeta-sendero__favorito',
    ) as HTMLButtonElement;
    boton.click();

    expect(emitidos).toEqual([SENDERO_PRUEBA.id]);
  });

  it('usa la insignia larga para la segunda ruta de prueba', () => {
    const elemento = crear(SENDERO_PRUEBA_2).nativeElement as HTMLElement;

    expect(elemento.querySelector('app-insignia-distancia')?.textContent).toContain(
      'Larga · 12 km',
    );
  });
});
