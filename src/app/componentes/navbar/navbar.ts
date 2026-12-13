import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ETIQUETA_ROL } from '../../modelos/usuario';
import { AuthService } from '../../servicios/auth.service';
import { ConfigService } from '../../servicios/config.service';
import { FavoritosService } from '../../servicios/favoritos.service';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly titulo = input('Senderos');

  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly favoritos = inject(FavoritosService);
  protected readonly config = inject(ConfigService);

  protected readonly menuAbierto = signal(false);
  protected readonly etiquetaRol = computed(() =>
    this.auth.rol() ? ETIQUETA_ROL[this.auth.rol() as 'visitante' | 'guia'] : '',
  );

  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  protected cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  protected cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.cerrarMenu();
    void this.router.navigateByUrl('/');
  }
}
