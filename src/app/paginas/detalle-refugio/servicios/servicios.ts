import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ETIQUETA_SERVICIO, ICONO_SERVICIO, Refugio } from '../../../modelos/refugio';

@Component({
  selector: 'app-servicios-refugio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './servicios.html',
  styleUrl: './servicios.css',
})
export class ServiciosRefugio {
  readonly refugio = input<Refugio | null>(null);

  protected etiqueta(servicio: Refugio['servicios'][number]): string {
    return ETIQUETA_SERVICIO[servicio];
  }

  protected icono(servicio: Refugio['servicios'][number]): string {
    return ICONO_SERVICIO[servicio];
  }
}
