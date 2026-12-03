import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero, ETIQUETA_DIFICULTAD } from '../../modelos/sendero';
import { ImagenConFallback } from '../imagen-con-fallback/imagen-con-fallback';

@Component({
  selector: 'app-tarjeta-sendero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ImagenConFallback],

  templateUrl: './tarjeta-sendero.html',
  styleUrl: './tarjeta-sendero.css',
})
export class TarjetaSendero {
  readonly sendero = input.required<Sendero>();
  readonly favorito = input(false);
  readonly alternarFavorito = output<string>();

  protected etiquetaDificultad(dificultad: Sendero['dificultad']): string {
    return ETIQUETA_DIFICULTAD[dificultad];
  }

  protected alternar(): void {
    this.alternarFavorito.emit(this.sendero().id);
  }
}
