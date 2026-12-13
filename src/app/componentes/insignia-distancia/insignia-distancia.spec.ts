import { TestBed } from '@angular/core/testing';
import { InsigniaDistancia } from './insignia-distancia';

describe('InsigniaDistancia', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InsigniaDistancia],
    }).compileComponents();
  });

  function crear(km: number): HTMLElement {
    const fixture = TestBed.createComponent(InsigniaDistancia);
    fixture.componentRef.setInput('km', km);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('marca como corta una distancia menor de 5 km', () => {
    const elemento = crear(4.9);

    expect(elemento.textContent).toContain('Corta · 4.9 km');
    expect(elemento.querySelector('.insignia--corta')).not.toBeNull();
  });

  it('marca como media desde 5 km y hasta menos de 10 km', () => {
    const desdeCinco = crear(5);
    const casiDiez = crear(9.9);

    expect(desdeCinco.textContent).toContain('Media · 5 km');
    expect(desdeCinco.querySelector('.insignia--media')).not.toBeNull();
    expect(casiDiez.textContent).toContain('Media · 9.9 km');
    expect(casiDiez.querySelector('.insignia--media')).not.toBeNull();
  });

  it('marca como larga una distancia de 10 km o superior', () => {
    const elemento = crear(10);

    expect(elemento.textContent).toContain('Larga · 10 km');
    expect(elemento.querySelector('.insignia--larga')).not.toBeNull();
  });
});
