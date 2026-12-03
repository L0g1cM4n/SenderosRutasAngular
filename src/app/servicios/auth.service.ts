import { Injectable, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { CUENTAS_DEMO } from '../datos/club';
import { Rol, Usuario } from '../modelos/usuario';

const CLAVE = 'senderos.sesion.v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly plataforma = inject(PLATFORM_ID);
  private readonly _usuario = signal<Usuario | null>(this.leer());

  readonly usuario = this._usuario.asReadonly();
  readonly autenticado = computed(() => this._usuario() !== null);
  readonly rol = computed<Rol | null>(() => this._usuario()?.rol ?? null);
  readonly esGuia = computed(() => this._usuario()?.rol === 'guia');
  readonly nombre = computed(() => this._usuario()?.nombre ?? 'Invitado');

  /**
   * Autenticación demostrativa en cliente. No existe backend de identidad
   * ni se almacenan contraseñas: solo se comparan credenciales de ejemplo.
   */
  iniciarSesion(correo: string, clave: string): boolean {
    const normalizado = correo.trim().toLowerCase();
    const cuenta = CUENTAS_DEMO.find(
      (candidata) => candidata.correo === normalizado && candidata.clave === clave,
    );
    if (!cuenta) {
      return false;
    }
    this._usuario.set({ ...cuenta.usuario });
    this.guardar();
    return true;
  }

  cerrarSesion(): void {
    this._usuario.set(null);
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      // Sin persistencia disponible.
    }
  }

  private leer(): Usuario | null {
    if (!isPlatformBrowser(this.plataforma)) {
      return null;
    }
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) {
        return null;
      }
      const datos: unknown = JSON.parse(crudo);
      if (!esUsuario(datos)) {
        return null;
      }
      return datos;
    } catch {
      return null;
    }
  }

  private guardar(): void {
    if (!isPlatformBrowser(this.plataforma)) {
      return;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(this._usuario()));
    } catch {
      // Sin persistencia disponible.
    }
  }
}

function esUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }
  const candidato = valor as Record<string, unknown>;
  return (
    typeof candidato['id'] === 'string' &&
    typeof candidato['nombre'] === 'string' &&
    typeof candidato['correo'] === 'string' &&
    (candidato['rol'] === 'visitante' || candidato['rol'] === 'guia')
  );
}
