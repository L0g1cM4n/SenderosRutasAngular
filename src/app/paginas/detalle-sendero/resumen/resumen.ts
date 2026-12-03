import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero } from '../../../modelos/sendero';
import { FavoritosService } from '../../../servicios/favoritos.service';
import { RefugiosService } from '../../../servicios/refugios.service';
import { IndicadorCarga } from '../../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../../componentes/mensaje-error/mensaje-error';

@Component({
  selector: 'app-resumen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IndicadorCarga, MensajeError],
  templateUrl: './resumen.html',
  styleUrl: './resumen.css',
})
export class Resumen {
  readonly sendero = input<Sendero | null>(null);

  protected readonly refugios = inject(RefugiosService);
  protected readonly favoritos = inject(FavoritosService);
  protected readonly refugiosDeLaRuta = computed(() => {
    const sendero = this.sendero();
    return sendero ? this.refugios.porSendero(sendero.id) : [];
  });

  protected alternarFavorito(): void {
    const sendero = this.sendero();
    if (sendero) {
      this.favoritos.alternar(sendero.id);
    }
  }

  protected recargarRefugios(): void {
    this.refugios.recargar();
  }
}
