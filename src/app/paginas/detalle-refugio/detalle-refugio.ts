import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ETIQUETA_SERVICIO, ICONO_SERVICIO, Refugio } from '../../modelos/refugio';
import { CatalogoService } from '../../servicios/catalogo.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { ImagenConFallback } from '../../componentes/imagen-con-fallback/imagen-con-fallback';

@Component({
  selector: 'app-detalle-refugio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ImagenConFallback, EstadoVacio],
  templateUrl: './detalle-refugio.html',
  styleUrl: './detalle-refugio.css',
})
export class DetalleRefugio {
  readonly id = input.required<string>();
  readonly refugio = input<Refugio | null>(null);

  private readonly catalogo = inject(CatalogoService);
  protected readonly sendero = computed(() => {
    const refugio = this.refugio();
    return refugio ? this.catalogo.obtenerPorId(refugio.senderoId) : undefined;
  });

  constructor() {
    this.catalogo.cargar();
  }

  protected etiqueta(servicio: Refugio['servicios'][number]): string {
    return ETIQUETA_SERVICIO[servicio];
  }

  protected icono(servicio: Refugio['servicios'][number]): string {
    return ICONO_SERVICIO[servicio];
  }
}
