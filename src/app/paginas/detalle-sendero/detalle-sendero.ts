import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { FavoritosService } from '../../servicios/favoritos.service';
import { RecientesService } from '../../servicios/recientes.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { ImagenConFallback } from '../../componentes/imagen-con-fallback/imagen-con-fallback';

@Component({
  selector: 'app-detalle-sendero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ImagenConFallback, EstadoVacio],
  templateUrl: './detalle-sendero.html',
  styleUrl: './detalle-sendero.css',
})
export class DetalleSendero {
  readonly id = input.required<string>();
  readonly sendero = input<Sendero | null>(null);

  protected readonly favoritos = inject(FavoritosService);
  private readonly recientes = inject(RecientesService);

  constructor() {
    effect(() => {
      const sendero = this.sendero();
      if (sendero) {
        this.recientes.registrar(sendero.id);
      }
    });
  }

  protected alternarFavorito(): void {
    const sendero = this.sendero();
    if (sendero) {
      this.favoritos.alternar(sendero.id);
    }
  }
}
