import { Injectable, computed, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Refugio } from '../modelos/refugio';

const URL_REFUGIOS = 'datos/refugios.json';

@Injectable({ providedIn: 'root' })
export class RefugiosService {
  private readonly http = inject(HttpClient);

  readonly recurso = httpResource<Refugio[]>(() => URL_REFUGIOS);
  readonly refugios = computed<readonly Refugio[]>(() => this.recurso.value() ?? []);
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

  /** Consulta puntual usada por el resolver de /refugios/:id. */
  obtenerPorId$(id: string): Observable<Refugio | undefined> {
    return this.http
      .get<Refugio[]>(URL_REFUGIOS)
      .pipe(map((refugios) => refugios.find((refugio) => refugio.id === id)));
  }

  recargar(): void {
    this.recurso.reload();
  }
}
