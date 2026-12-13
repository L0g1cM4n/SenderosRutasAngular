import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Planear } from './planear';
import { SENDERO_PRUEBA } from '../../../pruebas/fixtures';
import { fechaLocalISO } from '../../../utilidades/fecha-local';

function escribir(elemento: HTMLElement, selector: string, valor: string): void {
  const campo = elemento.querySelector(selector) as
    | HTMLInputElement
    | HTMLTextAreaElement;
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
}

describe('Planear', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Planear],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('no registra cambios antes de tocar el formulario', () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();

    expect(fixture.componentInstance.tieneCambios()).toBe(false);
  });

  it('detecta cambios sin guardar para el guard de salida', () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    escribir(elemento, '#plan-nombre', 'Ana');
    fixture.detectChanges();

    expect(fixture.componentInstance.tieneCambios()).toBe(true);
  });

  it('guarda la planificación y muestra la confirmación', async () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    escribir(elemento, '#plan-nombre', 'Ana Montaña');
    escribir(elemento, '#plan-correo', 'ana@ejemplo.com');
    escribir(elemento, '#plan-fecha', '2099-12-31');
    escribir(elemento, '#plan-participantes', '3');

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento.querySelector('.confirmacion')?.textContent).toContain(
      'Salida planificada',
    );
    expect(fixture.componentInstance.tieneCambios()).toBe(false);
    expect(localStorage.getItem('senderos.planes.v1')).toContain('sendero-prueba');
  });

  it('muestra los errores del formulario vacío', async () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    const errores = elemento.querySelectorAll('.error-campo');
    expect(errores.length).toBeGreaterThanOrEqual(3);
  });

  it('usa la fecha local como mínimo del selector', () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    const fecha = elemento.querySelector('#plan-fecha') as HTMLInputElement;

    expect(fecha.getAttribute('min')).toBe(fechaLocalISO());
  });

  it('rechaza un número decimal de participantes', async () => {
    const fixture = TestBed.createComponent(Planear);
    fixture.componentRef.setInput('sendero', SENDERO_PRUEBA);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    escribir(elemento, '#plan-nombre', 'Ana Montaña');
    escribir(elemento, '#plan-correo', 'ana@ejemplo.com');
    escribir(elemento, '#plan-fecha', '2099-12-31');
    escribir(elemento, '#plan-participantes', '2.5');

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    const errores = Array.from(elemento.querySelectorAll('.error-campo')).map(
      (nodo) => nodo.textContent ?? '',
    );
    expect(errores.join(' ')).toContain('entero');
    expect(elemento.querySelector('.confirmacion')).toBeNull();
    expect(localStorage.getItem('senderos.planes.v1')).toBeNull();
  });
});
