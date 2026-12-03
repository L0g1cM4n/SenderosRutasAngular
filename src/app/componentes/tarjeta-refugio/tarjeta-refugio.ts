import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ETIQUETA_SERVICIO, ICONO_SERVICIO, Refugio } from '../../modelos/refugio';
import { ImagenConFallback } from '../imagen-con-fallback/imagen-con-fallback';

@Component({
  selector: 'app-tarjeta-refugio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ImagenConFallback],
  templateUrl: './tarjeta-refugio.html',
  styleUrl: './tarjeta-refugio.css',
})
export class TarjetaRefugio {
  readonly refugio = input.required<Refugio>();
  readonly senderoNombre = input('');

  protected etiqueta(servicio: Refugio['servicios'][number]): string {
    return ETIQUETA_SERVICIO[servicio];
  }

  protected icono(servicio: Refugio['servicios'][number]): string {
    return ICONO_SERVICIO[servicio];
  }
}
