import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CLUB } from '../../datos/club';
import { Sendero } from '../../modelos/sendero';
import { CatalogoService } from '../../servicios/catalogo.service';
import { FavoritosService } from '../../servicios/favoritos.service';
import { MochilaService } from '../../servicios/mochila.service';
import { RecientesService } from '../../servicios/recientes.service';
import { RefugiosService } from '../../servicios/refugios.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { ImagenConFallback } from '../../componentes/imagen-con-fallback/imagen-con-fallback';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';
import { TarjetaRefugio } from '../../componentes/tarjeta-refugio/tarjeta-refugio';
import { TarjetaSendero } from '../../componentes/tarjeta-sendero/tarjeta-sendero';

@Component({
  selector: 'app-inicio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TarjetaSendero,
    TarjetaRefugio,
    ImagenConFallback,
    IndicadorCarga,
    MensajeError,
    EstadoVacio,
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  protected readonly catalogo = inject(CatalogoService);
  protected readonly refugios = inject(RefugiosService);
  protected readonly mochila = inject(MochilaService);
  protected readonly recientes = inject(RecientesService);
  protected readonly favoritos = inject(FavoritosService);

  protected readonly club = CLUB;
  protected readonly reservas = signal(0);
  protected readonly cargando = this.catalogo.cargando;
  protected readonly error = this.catalogo.error;
  protected readonly destacados = this.catalogo.destacados;
  protected readonly refugiosDestacados = computed(() => this.refugios.refugios().slice(0, 3));
  protected readonly recientesSenderos = computed(() =>
    this.recientes
      .ids()
      .map((id) => this.catalogo.obtenerPorId(id))
      .filter((sendero): sendero is Sendero => sendero !== undefined),
  );

  constructor() {
    this.catalogo.cargar();
  }

  protected alternarFavorito(id: string): void {
    this.favoritos.alternar(id);
  }

  protected agregarObjeto(nombre: string): void {
    this.mochila.agregar(nombre);
  }

  protected recargarRefugios(): void {
    this.refugios.recargar();
  }

  protected recargarCatalogo(): void {
    this.catalogo.recargar();
  }

  protected reservarRefugio(_id: string): void {
    this.reservas.update((total) => total + 1);
  }
}
