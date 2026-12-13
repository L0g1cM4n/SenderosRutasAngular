import { Injectable, computed, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { NuevaOpinion, Opinion } from '../modelos/opinion';
import { fechaLocalISO } from '../utilidades/fecha-local';

const URL_OPINIONES = 'datos/opiniones.json';

@Injectable({ providedIn: 'root' })
export class OpinionesService {
  private readonly _senderoId = signal<string | undefined>(undefined);
  private readonly _locales = signal<readonly Opinion[]>([]);

  /**
   * Recurso reactivo por sendero. El parámetro `senderoId` identifica la
   * petición, pero el archivo JSON de demostración es estático: el filtrado
   * efectivo se hace siempre en `porSendero()`.
   */
  readonly recurso = httpResource<Opinion[]>(
    () => {
      const senderoId = this._senderoId();
      return senderoId ? { url: URL_OPINIONES, params: { senderoId } } : undefined;
    },
    { defaultValue: [] },
  );

  private readonly remotas = computed<readonly Opinion[]>(() =>
    this.recurso.hasValue() ? this.recurso.value() : [],
  );

  readonly opiniones = computed<readonly Opinion[]>(() => [...this._locales(), ...this.remotas()]);

  readonly cargando = this.recurso.isLoading;

  readonly error = computed(() =>
    this.recurso.error() ? 'No se pudieron cargar las opiniones.' : null,
  );

  readonly total = computed(() => this.opiniones().length);

  /** Fija el sendero activo; cambiar de id dispara una nueva petición reactiva. */
  cargar(senderoId: string): void {
    if (this._senderoId() !== senderoId) {
      this._senderoId.set(senderoId);
    }
  }

  recargar(): void {
    this.recurso.reload();
  }

  porSendero(senderoId: string): readonly Opinion[] {
    return this.opiniones()
      .filter((opinion) => opinion.senderoId === senderoId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  promedio(senderoId: string): number {
    const lista = this.porSendero(senderoId);
    if (lista.length === 0) {
      return 0;
    }
    const suma = lista.reduce((total, opinion) => total + opinion.puntuacion, 0);
    return Math.round((suma / lista.length) * 10) / 10;
  }

  agregar(nueva: NuevaOpinion): Opinion {
    const opinion: Opinion = {
      id: `op-local-${Date.now()}`,
      autor: nueva.autor.trim(),
      puntuacion: nueva.puntuacion,
      comentario: nueva.comentario.trim(),
      fecha: fechaLocalISO(),
      senderoId: nueva.senderoId,
    };
    this._locales.update((opiniones) => [opinion, ...opiniones]);
    return opinion;
  }
}
