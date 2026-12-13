import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { CatalogoService } from '../../servicios/catalogo.service';
import { FavoritosService } from '../../servicios/favoritos.service';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';
import { TarjetaSendero } from '../../componentes/tarjeta-sendero/tarjeta-sendero';

function comoSlug(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Component({
  selector: 'app-por-region',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TarjetaSendero, IndicadorCarga, MensajeError, EstadoVacio],
  templateUrl: './por-region.html',
  styleUrl: './por-region.css',
})
export class PorRegion {
  /** El parámetro :region llega como input gracias a withComponentInputBinding(). */
  readonly region = input.required<string>();

  protected readonly catalogo = inject(CatalogoService);
  private readonly favoritos = inject(FavoritosService);

  protected readonly cargando = this.catalogo.cargando;
  protected readonly error = this.catalogo.error;
  protected readonly visibles = computed<readonly Sendero[]>(() => {
    const buscada = comoSlug(this.region());
    return this.catalogo.senderos().filter((sendero) => comoSlug(sendero.region) === buscada);
  });
  protected readonly nombreRegion = computed(
    () => this.visibles()[0]?.region ?? this.region(),
  );

  constructor() {
    this.catalogo.cargar();
  }

  protected alternarFavorito(id: string): void {
    this.favoritos.alternar(id);
  }

  protected esFavorito(id: string): boolean {
    return this.favoritos.esFavorito(id);
  }

  protected recargar(): void {
    this.catalogo.recargar();
  }
}
