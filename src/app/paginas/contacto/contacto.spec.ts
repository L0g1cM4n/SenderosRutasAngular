import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Contacto } from './contacto';

function escribir(elemento: HTMLElement, selector: string, valor: string): void {
  const campo = elemento.querySelector(selector) as
    | HTMLInputElement
    | HTMLTextAreaElement;
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
}

describe('Contacto', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contacto],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('muestra errores de validación al enviar el formulario vacío', async () => {
    const fixture = TestBed.createComponent(Contacto);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    const errores = Array.from(elemento.querySelectorAll('.error-campo')).map(
      (nodo) => nodo.textContent ?? '',
    );
    expect(errores.length).toBeGreaterThanOrEqual(3);
    expect(errores.join(' ')).toContain('El nombre es obligatorio');
    expect(errores.join(' ')).toContain('El correo es obligatorio');
    expect(errores.join(' ')).toContain('El mensaje es obligatorio');
  });

  it('envía el formulario cuando todos los datos son válidos', async () => {
    const fixture = TestBed.createComponent(Contacto);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    escribir(elemento, '#contacto-nombre', 'Ana Montaña');
    escribir(elemento, '#contacto-correo', 'ana@ejemplo.com');
    escribir(
      elemento,
      '#contacto-mensaje',
      'Quiero información sobre la ruta del Cañón del Viento.',
    );

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento.querySelector('.alerta--exito')?.textContent).toContain(
      'Mensaje enviado',
    );
  });

  it('detecta cambios sin guardar y los limpia tras un envío válido', async () => {
    const fixture = TestBed.createComponent(Contacto);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.tieneCambios()).toBe(false);

    escribir(elemento, '#contacto-nombre', 'Ana Montaña');
    fixture.detectChanges();
    expect(fixture.componentInstance.tieneCambios()).toBe(true);

    escribir(elemento, '#contacto-correo', 'ana@ejemplo.com');
    escribir(
      elemento,
      '#contacto-mensaje',
      'Quiero información sobre la ruta del Cañón del Viento.',
    );

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.tieneCambios()).toBe(false);

    escribir(elemento, '#contacto-mensaje', 'Quiero cambiar el mensaje enviado.');
    fixture.detectChanges();
    expect(fixture.componentInstance.tieneCambios()).toBe(true);
  });
});
