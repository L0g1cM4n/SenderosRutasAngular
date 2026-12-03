import { Injectable, computed, signal } from '@angular/core';

export interface ObjetoMochila {
  nombre: string;
  listo: boolean;
}

@Injectable({ providedIn: 'root' })
export class MochilaService {
  private readonly _objetos = signal<readonly ObjetoMochila[]>([]);

  readonly objetos = this._objetos.asReadonly();
  readonly faltan = computed(() => this._objetos().filter((objeto) => !objeto.listo).length);
  readonly total = computed(() => this._objetos().length);

  agregar(nombre: string): void {
    const limpio = nombre.trim();
    if (!limpio || this._objetos().some((objeto) => objeto.nombre === limpio)) {
      return;
    }
    this._objetos.update((objetos) => [...objetos, { nombre: limpio, listo: false }]);
  }

  marcar(nombre: string): void {
    this._objetos.update((objetos) =>
      objetos.map((objeto) =>
        objeto.nombre === nombre ? { ...objeto, listo: !objeto.listo } : objeto,
      ),
    );
  }

  quitar(nombre: string): void {
    this._objetos.update((objetos) => objetos.filter((objeto) => objeto.nombre !== nombre));
  }

  reiniciar(): void {
    this._objetos.set([]);
  }
}
