import { Injectable, Injector, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable, filter, map, take, throwError } from 'rxjs';
import { Refugio } from '../modelos/refugio';

const URL_REFUGIOS = 'datos/refugios.json';

@Injectable({ providedIn: 'root' })
export class RefugiosService {
  private readonly injector = inject(Injector);

  readonly recurso = httpResource<Refugio[]>(() => URL_REFUGIOS, { defaultValue: [] });
  readonly refugios = computed<readonly Refugio[]>(() =>
    this.recurso.hasValue() ? this.recurso.value() : [],
  );
  readonly cargando = this.recurso.isLoading;
  readonly error = computed(() =>
    this.recurso.error() ? 'No se pudieron cargar los refugios. Revisa tu conexión.' : null,
  );
  readonly vacio = computed(
    () => this.recurso.hasValue() && this.refugios().length === 0,
  );

  obtener(id: string): Refugio | undefined {
    return this.refugios().find((refugio) => refugio.id === id);
  }

  porSendero(senderoId: string): readonly Refugio[] {
    return this.refugios().filter((refugio) => refugio.senderoId === senderoId);
  }

  /**
   * Espera al estado terminal del mismo `httpResource` que usa la lista.
   * No abre una petición HTTP paralela: si el recurso ya cargó, responde con
   * su valor; si falló, se reintenta una vez y se propaga el error resultante.
   */
  obtenerPorId$(id: string): Observable<Refugio | undefined> {
    const errorPrevio = this.recurso.status() === 'error' ? this.recurso.error() : undefined;
    if (errorPrevio) {
      const reintentoIniciado = this.recurso.reload();
      if (!reintentoIniciado) {
        return throwError(() => errorPrevio);
      }
    }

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
        if (!this.recurso.hasValue()) {
          return undefined;
        }
        return this.recurso.value().find((refugio) => refugio.id === id);
      }),
    );
  }

  recargar(): void {
    this.recurso.reload();
  }
}
