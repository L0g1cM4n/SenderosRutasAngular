import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import {
  CriterioOrden,
  FiltrosCatalogo,
  Sendero,
} from '../modelos/sendero';

const URL_SENDEROS = 'datos/senderos.json';

const PESO_DIFICULTAD: Readonly<Record<Sendero['dificultad'], number>> = {
  baja: 1,
  media: 2,
  alta: 3,
};

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly _senderos = signal<readonly Sendero[]>([]);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private peticion$?: Observable<readonly Sendero[]>;

  readonly senderos = this._senderos.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();
  readonly total = computed(() => this._senderos().length);
  readonly regiones = computed(() =>
    [...new Set(this._senderos().map((sendero) => sendero.region))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    ),
  );
  readonly destacados = computed(() => this._senderos().slice(0, 3));

  cargar(): void {
    this.asegurarCargados().subscribe();
  }

  asegurarCargados(): Observable<readonly Sendero[]> {
    if (!this.peticion$) {
      this._cargando.set(true);
      this.peticion$ = this.http.get<Sendero[]>(URL_SENDEROS).pipe(
        tap((lista) => {
          this._senderos.set(lista);
          this._error.set(null);
        }),
        catchError(() => {
          this._error.set('No se pudieron cargar los senderos. Inténtalo de nuevo.');
          return of([] as readonly Sendero[]);
        }),
        finalize(() => this._cargando.set(false)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    }
    return this.peticion$;
  }

  obtenerPorId(id: string): Sendero | undefined {
    return this._senderos().find((sendero) => sendero.id === id);
  }

  obtenerPorId$(id: string): Observable<Sendero | undefined> {
    return this.asegurarCargados().pipe(
      map((lista) => lista.find((sendero) => sendero.id === id)),
    );
  }

  filtrar(filtros: FiltrosCatalogo): readonly Sendero[] {
    const texto = filtros.texto.trim().toLowerCase();
    const resultado = this._senderos().filter((sendero) => {
      const coincideTexto =
        !texto ||
        sendero.nombre.toLowerCase().includes(texto) ||
        sendero.region.toLowerCase().includes(texto) ||
        sendero.descripcion.toLowerCase().includes(texto);
      const coincideDificultad =
        filtros.dificultad === 'todas' || sendero.dificultad === filtros.dificultad;
      const coincideRegion = !filtros.region || sendero.region === filtros.region;
      return coincideTexto && coincideDificultad && coincideRegion;
    });
    return this.ordenar(resultado, filtros.orden);
  }

  ordenar(senderos: readonly Sendero[], criterio: CriterioOrden): readonly Sendero[] {
    const copia = [...senderos];
    switch (criterio) {
      case 'distancia':
        return copia.sort((a, b) => a.distanciaKm - b.distanciaKm);
      case 'duracion':
        return copia.sort((a, b) => a.duracionHoras - b.duracionHoras);
      case 'desnivel':
        return copia.sort((a, b) => b.desnivelM - a.desnivelM);
      case 'dificultad':
        return copia.sort(
          (a, b) => PESO_DIFICULTAD[b.dificultad] - PESO_DIFICULTAD[a.dificultad],
        );
      case 'nombre':
      default:
        return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    }
  }
}
