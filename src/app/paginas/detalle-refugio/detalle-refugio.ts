import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { Refugio } from '../../modelos/refugio';
import { CatalogoService } from '../../servicios/catalogo.service';
import { RefugiosService } from '../../servicios/refugios.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { ImagenConFallback } from '../../componentes/imagen-con-fallback/imagen-con-fallback';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';

@Component({
  selector: 'app-detalle-refugio',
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
  templateUrl: './detalle-refugio.html',
  styleUrl: './detalle-refugio.css',
})
export class DetalleRefugio {
  readonly id = input.required<string>();
  readonly refugio = input<Refugio | null>(null);

  private readonly catalogo = inject(CatalogoService);
  private readonly refugios = inject(RefugiosService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly error = this.refugios.error;
  protected readonly cargando = this.refugios.cargando;
  protected readonly sendero = computed(() => {
    const refugio = this.refugio();
    return refugio ? this.catalogo.obtenerPorId(refugio.senderoId) : undefined;
  });

  constructor() {
    this.catalogo.cargar();
  }

  /**
   * Fuerza una nueva navegación a la misma ruta para que el resolver vuelva a
   * consultar el recurso. El servicio reintenta la carga si estaba en error.
   */
  protected reintentar(): void {
    void this.router
      .navigate([], {
        relativeTo: this.ruta,
        queryParams: { reintento: Date.now() },
        replaceUrl: true,
      })
      .then(() => {
        if (this.refugio() && !this.error()) {
          void this.router.navigate([], {
            relativeTo: this.ruta,
            queryParams: {},
            replaceUrl: true,
          });
        }
      });
  }
}
