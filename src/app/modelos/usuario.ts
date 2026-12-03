export type Rol = 'visitante' | 'guia';

export interface Usuario {
  readonly id: string;
  nombre: string;
  correo: string;
  rol: Rol;
}

export interface Credenciales {
  correo: string;
  clave: string;
}

export const ETIQUETA_ROL: Readonly<Record<Rol, string>> = {
  visitante: 'Visitante',
  guia: 'Guía de montaña',
};
