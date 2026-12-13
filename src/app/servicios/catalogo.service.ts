import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable, filter, map, take } from 'rxjs';
import { CriterioOrden, FiltrosCatalogo, Sendero } from '../modelos/sendero';

const URL_SENDEROS = 'datos/senderos.json';

const PESO_DIFICULTAD: Readonly<Record<Sendero['dificultad'], number>> = {
  baja: 1,
  media: 2,
  alta: 3,
};

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly injector = inject(Injector);
  private readonly url = signal<string | undefined>(undefined);

  /**
   * Recurso HTTP perezoso: no lanza la petición hasta que alguien llama a
   * `cargar()` o `obtenerPorId$()`. Así se conserva el comportamiento de
   * carga bajo demanda que ya tenían las páginas.
   */
  readonly recurso = httpResource<Sendero[]>(() => this.url(), {
    defaultValue: [],
  });

  readonly senderos = computed<readonly Sendero[]>(() =>
    this.recurso.hasValue() ? this.recurso.value() : [],
  );

  readonly cargando = this.recurso.isLoading;

  readonly error = computed(() =>
    this.recurso.error() ? 'No se pudieron cargar los senderos. Inténtalo de nuevo.' : null,
  );

  readonly total = computed(() => this.senderos().length);

  readonly regiones = computed(() =>
    [...new Set(this.senderos().map((sendero) => sendero.region))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    ),
  );

  readonly destacados = computed(() => this.senderos().slice(0, 3));

  /** Inicia la carga si aún no se ha hecho y reintenta si el recurso falló. */
  cargar(): void {
    if (!this.url()) {
      this.url.set(URL_SENDEROS);
      return;
    }

    const estado = this.recurso.status();
    if (estado === 'error' || estado === 'idle') {
      this.recurso.reload();
    }
  }

  /** Fuerza una nueva petición conservando el sendero ya cargado si lo hubiera. */
  recargar(): void {
    if (!this.url()) {
      this.url.set(URL_SENDEROS);
      return;
    }

    this.recurso.reload();
  }

  obtenerPorId(id: string): Sendero | undefined {
    return this.senderos().find((sendero) => sendero.id === id);
  }

  /**
   * Espera al estado terminal del recurso, activando la carga si todavía no
   * se había iniciado. Si había un error previo, lo descarta y reintenta una
   * vez, igual que hacía la caché descartable anterior.
   */
  obtenerPorId$(id: string): Observable<Sendero | undefined> {
    const errorPrevio = this.recurso.status() === 'error' ? this.recurso.error() : undefined;

    this.cargar();

    return toObservable(this.recurso.status, { injector: this.injector }).pipe(
      filter((estado) => estado === 'resolved' || estado === 'error'),
      // Ignora el error que ya estaba presente antes de iniciar esta consulta.
      filter((estado) => !(estado === 'error' && this.recurso.error() === errorPrevio)),
      take(1),
      map(() => {
        const error = this.recurso.error();
        if (error) {
          throw error;
        }
        return this.recurso.hasValue()
          ? this.recurso.value().find((sendero) => sendero.id === id)
          : undefined;
      }),
    );
  }

  filtrar(filtros: FiltrosCatalogo): readonly Sendero[] {
    const texto = filtros.texto.trim().toLowerCase();
    const resultado = this.senderos().filter((sendero) => {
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
        return copia.sort((a, b) => PESO_DIFICULTAD[b.dificultad] - PESO_DIFICULTAD[a.dificultad]);
      case 'nombre':
      default:
        return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    }
  }
}
