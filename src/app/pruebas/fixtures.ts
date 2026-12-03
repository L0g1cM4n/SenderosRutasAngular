import { Opinion } from '../modelos/opinion';
import { Refugio } from '../modelos/refugio';
import { Sendero } from '../modelos/sendero';

export const SENDERO_PRUEBA: Sendero = {
  id: 'sendero-prueba',
  nombre: 'Sendero de prueba',
  descripcion: 'Ruta ficticia utilizada únicamente en las pruebas automatizadas.',
  region: 'Valle de Pruebas',
  dificultad: 'media',
  distanciaKm: 8.5,
  duracionHoras: 3,
  desnivelM: 420,
  imagen: 'imagenes/fallback-sendero.svg',
  recomendaciones: ['Lleva agua', 'Consulta el tiempo'],
  equipamiento: ['Agua', 'Botas', 'Frontal'],
  puntoInicio: 'Plaza de Pruebas',
  coordenadas: { lat: 40.0, lng: -3.0 },
  fotos: [
    { url: 'imagenes/fallback-sendero.svg', alt: 'Vista de prueba uno' },
    { url: 'imagenes/fallback-sendero.svg', alt: 'Vista de prueba dos' },
  ],
};

export const SENDERO_PRUEBA_2: Sendero = {
  ...SENDERO_PRUEBA,
  id: 'sendero-prueba-2',
  nombre: 'Alto de Pruebas',
  region: 'Sierra de Pruebas',
  dificultad: 'alta',
  distanciaKm: 12,
  duracionHoras: 5,
  desnivelM: 900,
};

export const REFUGIO_PRUEBA: Refugio = {
  id: 'refugio-prueba',
  nombre: 'Refugio de prueba',
  capacidad: 20,
  senderoId: SENDERO_PRUEBA.id,
  tieneAgua: true,
  servicios: ['camas', 'cocina', 'baños'],
  descripcion: 'Refugio ficticio utilizado únicamente en las pruebas automatizadas.',
  imagen: 'imagenes/fallback-refugio.svg',
  ubicacion: 'Ladera de Pruebas',
};

export const OPINION_PRUEBA: Opinion = {
  id: 'opinion-prueba',
  autor: 'Persona de prueba',
  puntuacion: 4,
  comentario: 'Una ruta ficticia muy entretenida para las pruebas.',
  fecha: '2026-01-15',
  senderoId: SENDERO_PRUEBA.id,
};

export const OPINION_PRUEBA_2: Opinion = {
  ...OPINION_PRUEBA,
  id: 'opinion-prueba-2',
  autor: 'Otra persona',
  puntuacion: 5,
  fecha: '2026-02-20',
};
