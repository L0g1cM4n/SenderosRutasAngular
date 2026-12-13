import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { CatalogoService } from '../../servicios/catalogo.service';
import { FavoritosService } from '../../servicios/favoritos.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';
import { TarjetaSendero } from '../../componentes/tarjeta-sendero/tarjeta-sendero';

@Component({
  selector: 'app-favoritos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TarjetaSendero, IndicadorCarga, MensajeError, EstadoVacio],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css',
})
export class Favoritos {
  private readonly catalogo = inject(CatalogoService);
  protected readonly favoritos = inject(FavoritosService);
  protected readonly cargando = this.catalogo.cargando;
  protected readonly error = this.catalogo.error;

  protected readonly senderos = computed<readonly Sendero[]>(() =>
    this.favoritos
      .favoritos()
      .map((id) => this.catalogo.obtenerPorId(id))
      .filter((sendero): sendero is Sendero => sendero !== undefined),
  );

  constructor() {
    this.catalogo.cargar();
  }

  protected alternarFavorito(id: string): void {
    this.favoritos.eliminar(id);
  }

  protected recargarCatalogo(): void {
    this.catalogo.recargar();
  }
}
