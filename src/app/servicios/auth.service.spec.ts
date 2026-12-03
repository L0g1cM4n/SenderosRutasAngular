import { TestBed } from '@angular/core/testing';
import { CUENTAS_DEMO } from '../datos/club';
import { AuthService } from './auth.service';

const CLAVE = 'senderos.sesion.v1';

describe('AuthService', () => {
  let servicio: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('empieza sin sesión', () => {
    expect(servicio.autenticado()).toBe(false);
    expect(servicio.usuario()).toBeNull();
    expect(servicio.nombre()).toBe('Invitado');
  });

  it('inicia sesión con una cuenta de demostración y normaliza el correo', () => {
    const cuenta = CUENTAS_DEMO[0];

    const correcto = servicio.iniciarSesion(`  ${cuenta.correo.toUpperCase()} `, cuenta.clave);

    expect(correcto).toBe(true);
    expect(servicio.autenticado()).toBe(true);
    expect(servicio.usuario()?.correo).toBe(cuenta.correo);
    expect(servicio.rol()).toBe('visitante');
    expect(servicio.nombre()).toBe(cuenta.usuario.nombre);
    expect(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')).toMatchObject({
      correo: cuenta.correo,
    });
  });

  it('rechaza credenciales incorrectas', () => {
    const cuenta = CUENTAS_DEMO[0];

    expect(servicio.iniciarSesion(cuenta.correo, 'clave-incorrecta')).toBe(false);
    expect(servicio.autenticado()).toBe(false);
    expect(localStorage.getItem(CLAVE)).toBeNull();
  });

  it('reconoce el rol de guía y cierra la sesión', () => {
    const guia = CUENTAS_DEMO[1];

    expect(servicio.iniciarSesion(guia.correo, guia.clave)).toBe(true);
    expect(servicio.esGuia()).toBe(true);

    servicio.cerrarSesion();

    expect(servicio.autenticado()).toBe(false);
    expect(servicio.esGuia()).toBe(false);
    expect(localStorage.getItem(CLAVE)).toBeNull();
  });

  it('recupera una sesión válida guardada', () => {
    const cuenta = CUENTAS_DEMO[0];
    localStorage.setItem(CLAVE, JSON.stringify(cuenta.usuario));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const nuevo = TestBed.inject(AuthService);

    expect(nuevo.autenticado()).toBe(true);
    expect(nuevo.usuario()?.id).toBe(cuenta.usuario.id);
  });

  it('descarta una sesión guardada con formato inválido', () => {
    localStorage.setItem(CLAVE, JSON.stringify({ correo: 'sin-rol@demo' }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const nuevo = TestBed.inject(AuthService);

    expect(nuevo.autenticado()).toBe(false);
  });
});
