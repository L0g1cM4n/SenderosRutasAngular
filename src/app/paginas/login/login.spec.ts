import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';
import { CUENTAS_DEMO } from '../../datos/club';

function escribir(elemento: HTMLElement, selector: string, valor: string): void {
  const campo = elemento.querySelector(selector) as HTMLInputElement;
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
}

describe('Login', () => {
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([])],
    }).compileComponents();
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('muestra un error si las credenciales están vacías', () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(elemento.querySelector('.alerta--error')?.textContent).toContain(
      'Introduce tu correo y tu contraseña',
    );
  });

  it('muestra un error con credenciales incorrectas', () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    escribir(elemento, '#login-correo', 'nadie@cumbre.demo');
    escribir(elemento, '#login-clave', 'incorrecta');
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(elemento.querySelector('.alerta--error')?.textContent).toContain(
      'Las credenciales no son válidas',
    );
  });

  it('inicia sesión con una cuenta demo y navega al destino seguro', () => {
    const navegar = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;
    const cuenta = CUENTAS_DEMO[0];

    escribir(elemento, '#login-correo', cuenta.correo);
    escribir(elemento, '#login-clave', cuenta.clave);
    elemento.querySelector('form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(navegar).toHaveBeenCalledWith('/');
    expect(elemento.querySelector('.sesion')?.textContent).toContain(cuenta.usuario.nombre);
  });

  it('permite rellenar el formulario con una cuenta de demostración', () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;
    const boton = elemento.querySelector('.demo__cuenta button') as HTMLButtonElement;

    boton.click();
    fixture.detectChanges();

    const correo = elemento.querySelector('#login-correo') as HTMLInputElement;
    const clave = elemento.querySelector('#login-clave') as HTMLInputElement;

    expect(correo.value).toBe(CUENTAS_DEMO[0].correo);
    expect(clave.value).toBe(CUENTAS_DEMO[0].clave);
  });
});
