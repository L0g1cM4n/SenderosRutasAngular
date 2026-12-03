import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of } from 'rxjs';
import { NuevaOpinion, Opinion } from '../modelos/opinion';

const URL_OPINIONES = 'datos/opiniones.json';

@Injectable({ providedIn: 'root' })
export class OpinionesService {
  private readonly http = inject(HttpClient);
  private readonly _opiniones = signal<readonly Opinion[]>([]);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private cargado = false;

  readonly opiniones = this._opiniones.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();

  cargar(forzar = false): void {
    if ((this.cargado && !forzar) || this._cargando()) {
      return;
    }
    this._cargando.set(true);
    this.http
      .get<Opinion[]>(URL_OPINIONES)
      .pipe(
        catchError(() => {
          this._error.set('No se pudieron cargar las opiniones.');
          return of([] as Opinion[]);
        }),
        finalize(() => this._cargando.set(false)),
      )
      .subscribe((opiniones) => {
        this._opiniones.set(opiniones);
        if (opiniones.length > 0) {
          this._error.set(null);
        }
        this.cargado = true;
      });
  }

  porSendero(senderoId: string): readonly Opinion[] {
    return this._opiniones()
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
      fecha: new Date().toISOString().slice(0, 10),
      senderoId: nueva.senderoId,
    };
    this._opiniones.update((opiniones) => [opinion, ...opiniones]);
    return opinion;
  }

  readonly total = computed(() => this._opiniones().length);
}
