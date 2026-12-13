import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Refugio } from '../../modelos/refugio';
import { CatalogoService } from '../../servicios/catalogo.service';
import { RefugiosService } from '../../servicios/refugios.service';
import { Buscador } from '../../componentes/buscador/buscador';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';
import { TarjetaRefugio } from '../../componentes/tarjeta-refugio/tarjeta-refugio';

@Component({
  selector: 'app-refugios',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Buscador, TarjetaRefugio, IndicadorCarga, MensajeError, EstadoVacio],
  templateUrl: './refugios.html',
  styleUrl: './refugios.css',
})
export class Refugios {
  protected readonly servicio = inject(RefugiosService);
  private readonly catalogo = inject(CatalogoService);
  protected readonly texto = signal('');
  protected readonly reservas = signal(0);

  protected readonly filtrados = computed<readonly Refugio[]>(() => {
    const texto = this.texto().trim().toLowerCase();
    if (!texto) {
      return this.servicio.refugios();
    }
    return this.servicio.refugios().filter(
      (refugio) =>
        refugio.nombre.toLowerCase().includes(texto) ||
        refugio.ubicacion.toLowerCase().includes(texto),
    );
  });

  constructor() {
    this.catalogo.cargar();
  }

  protected nombreSendero(senderoId: string): string {
    return this.catalogo.obtenerPorId(senderoId)?.nombre ?? 'Sendero del club';
  }

  protected recargar(): void {
    this.servicio.recargar();
  }

  protected reservarRefugio(_id: string): void {
    this.reservas.update((total) => total + 1);
  }
}
