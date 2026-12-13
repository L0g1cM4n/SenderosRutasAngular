import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { CatalogoService } from '../../servicios/catalogo.service';
import { FavoritosService } from '../../servicios/favoritos.service';
import { RecientesService } from '../../servicios/recientes.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { ImagenConFallback } from '../../componentes/imagen-con-fallback/imagen-con-fallback';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';

@Component({
  selector: 'app-detalle-sendero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    ImagenConFallback,
    EstadoVacio,
    IndicadorCarga,
    MensajeError,
  ],
  templateUrl: './detalle-sendero.html',
  styleUrl: './detalle-sendero.css',
})
export class DetalleSendero {
  readonly id = input.required<string>();
  readonly sendero = input<Sendero | null>(null);

  protected readonly favoritos = inject(FavoritosService);
  private readonly catalogo = inject(CatalogoService);
  protected readonly error = this.catalogo.error;
  protected readonly cargando = this.catalogo.cargando;

  private readonly recientes = inject(RecientesService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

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

  /**
   * Fuerza una nueva navegación a la misma ruta para que el resolver se
   * ejecute otra vez y el catálogo pueda reintentar la carga fallida.
   */
  protected reintentar(): void {
    void this.router
      .navigate([], {
        relativeTo: this.ruta,
        queryParams: { reintento: Date.now() },
        replaceUrl: true,
      })
      .then(() => {
        if (this.sendero() && !this.error()) {
          void this.router.navigate([], {
            relativeTo: this.ruta,
            queryParams: {},
            replaceUrl: true,
          });
        }
      });
  }

  /** Vuelve al catálogo priorizando las rutas más cortas. */
  protected volver(): void {
    void this.router.navigate(['/senderos'], {
      queryParams: { orden: 'distancia' },
    });
  }
}
