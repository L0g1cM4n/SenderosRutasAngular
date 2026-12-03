import { Injectable, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

const CLAVE = 'senderos.favoritos.v1';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly plataforma = inject(PLATFORM_ID);
  private readonly _favoritos = signal<readonly string[]>(this.leer());

  readonly favoritos = this._favoritos.asReadonly();
  readonly total = computed(() => this._favoritos().length);
  readonly vacio = computed(() => this._favoritos().length === 0);

  esFavorito(id: string): boolean {
    return this._favoritos().includes(id);
  }

  agregar(id: string): void {
    if (this.esFavorito(id)) {
      return;
    }
    this._favoritos.update((ids) => [...ids, id]);
    this.guardar();
  }

  eliminar(id: string): void {
    this._favoritos.update((ids) => ids.filter((favorito) => favorito !== id));
    this.guardar();
  }

  alternar(id: string): void {
    if (this.esFavorito(id)) {
      this.eliminar(id);
      return;
    }
    this.agregar(id);
  }

  limpiar(): void {
    this._favoritos.set([]);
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
      return datos.filter((valor): valor is string => typeof valor === 'string');
    } catch {
      return [];
    }
  }

  private guardar(): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(this._favoritos()));
    } catch {
      // Almacenamiento no disponible (modo privado, cuota llena): el estado sigue en memoria.
    }
  }
}
