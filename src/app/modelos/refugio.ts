export type Servicio = 'camas' | 'cocina' | 'baños';

export interface Refugio {
  readonly id: string;
  nombre: string;
  capacidad: number;
  senderoId: string;
  tieneAgua: boolean;
  servicios: Servicio[];
  descripcion: string;
  imagen: string;
  /** Ubicación ficticia y demostrativa; no es una dirección real. */
  ubicacion: string;
}

export const ETIQUETA_SERVICIO: Readonly<Record<Servicio, string>> = {
  camas: 'Camas',
  cocina: 'Cocina equipada',
  baños: 'Baños',
};

export const ICONO_SERVICIO: Readonly<Record<Servicio, string>> = {
  camas: '🛏️',
  cocina: '🍳',
  baños: '🚻',
};
