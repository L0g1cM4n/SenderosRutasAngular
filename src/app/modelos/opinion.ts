export type Estrellas = 1 | 2 | 3 | 4 | 5;

export interface Opinion {
  readonly id: string;
  autor: string;
  /** Puntuación entera entre 1 y 5. */
  puntuacion: Estrellas;
  comentario: string;
  /** Fecha en formato ISO 8601. */
  fecha: string;
  senderoId: string;
}

export type NuevaOpinion = Pick<Opinion, 'autor' | 'puntuacion' | 'comentario' | 'senderoId'>;
