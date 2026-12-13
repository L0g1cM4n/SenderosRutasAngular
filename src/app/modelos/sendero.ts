export type Dificultad = 'baja' | 'media' | 'alta';

export interface FotoSendero {
  readonly url: string;
  readonly alt: string;
}

export interface CoordenadasDemo {
  /** Latitud ficticia usada solo con fines demostrativos. */
  readonly lat: number;
  /** Longitud ficticia usada solo con fines demostrativos. */
  readonly lng: number;
}

export interface Sendero {
  readonly id: string;
  nombre: string;
  descripcion: string;
  region: string;
  dificultad: Dificultad;
  distanciaKm: number;
  duracionHoras: number;
  desnivelM: number;
  imagen: string;
  recomendaciones: string[];
  equipamiento: string[];
  /** Punto de partida ficticio, no corresponde a una ubicación real. */
  puntoInicio: string;
  /** Coordenadas demostrativas; no representan un lugar real. */
  coordenadas: CoordenadasDemo;
  fotos: FotoSendero[];
  /** Imagen opcional de portada; los datos actuales usan `imagen` y `fotos`. */
  foto?: string;
}

export type CriterioOrden = 'nombre' | 'distancia' | 'duracion' | 'desnivel' | 'dificultad';

export interface FiltrosCatalogo {
  texto: string;
  dificultad: Dificultad | 'todas';
  region: string;
  orden: CriterioOrden;
}

export const ORDEN_POR_DEFECTO: CriterioOrden = 'nombre';

export const DIFICULTADES: readonly Dificultad[] = ['baja', 'media', 'alta'];

export const ETIQUETA_DIFICULTAD: Readonly<Record<Dificultad, string>> = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
};
