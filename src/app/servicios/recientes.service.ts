import { Injectable, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

const CLAVE = 'senderos.recientes.v1';
const MAXIMO = 3;

@Injectable({ providedIn: 'root' })
export class RecientesService {
  private readonly plataforma = inject(PLATFORM_ID);
  private readonly _ids = signal<readonly string[]>(this.leer());

  readonly ids = this._ids.asReadonly();
  readonly total = computed(() => this._ids().length);

  registrar(id: string): void {
    this._ids.update((ids) => [id, ...ids.filter((existente) => existente !== id)].slice(0, MAXIMO));
    this.guardar();
  }

  limpiar(): void {
    this._ids.set([]);
    this.guardar();
  }

  private leer(): readonly string[] {
    if (!isPlatformBrowser(this.plataforma)) {
      return [];
    }
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) {
        return [];
      }
      const datos: unknown = JSON.parse(crudo);
      if (!Array.isArray(datos)) {
        return [];
      }
      return datos
        .filter((valor): valor is string => typeof valor === 'string')
        .slice(0, MAXIMO);
    } catch {
      return [];
    }
  }

  private guardar(): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(this._ids()));
    } catch {
      // Sin persistencia disponible: se conserva el estado en memoria.
    }
  }
}
