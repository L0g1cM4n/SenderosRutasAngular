import { Credenciales, Usuario } from '../modelos/usuario';

export const CLUB = {
  nombre: 'Club de Montaña Cumbre',
  nombreCorto: 'Cumbre',
  lema: 'Sube con cabeza, camina con respeto.',
  anio: 2026,
  correo: 'hola@clubcumbre.demo',
  telefono: '+34 900 000 000',
  direccion: 'Refugio base ficticio, Valle de las Nieblas',
} as const;

export interface CuentaDemo extends Credenciales {
  readonly usuario: Usuario;
  readonly descripcion: string;
}

/**
 * Credenciales de demostración. No existe un backend de identidad:
 * la autenticación es local y no ofrece seguridad de producción.
 */
export const CUENTAS_DEMO: readonly CuentaDemo[] = [
  {
    correo: 'visitante@cumbre.demo',
    clave: 'cumbre2026',
    descripcion: 'Cuenta de visitante para guardar favoritos y planificar salidas.',
    usuario: {
      id: 'usr-visitante',
      nombre: 'Elena Senderista',
      correo: 'visitante@cumbre.demo',
      rol: 'visitante',
    },
  },
  {
    correo: 'guia@cumbre.demo',
    clave: 'cumbre2026',
    descripcion: 'Cuenta de guía con acceso al panel de administración del club.',
    usuario: {
      id: 'usr-guia',
      nombre: 'Iker Cumbre',
      correo: 'guia@cumbre.demo',
      rol: 'guia',
    },
  },
];

export const AVISO_DEMO =
  'Datos y ubicaciones ficticias con fines académicos. La autenticación es demostrativa y no constituye seguridad de producción.';
