import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero } from '../../modelos/sendero';
import { ImagenConFallback } from '../imagen-con-fallback/imagen-con-fallback';
import { InsigniaDistancia } from '../insignia-distancia/insignia-distancia';

@Component({
  selector: 'app-tarjeta-sendero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ImagenConFallback, InsigniaDistancia],

  templateUrl: './tarjeta-sendero.html',
  styleUrl: './tarjeta-sendero.css',
})
export class TarjetaSendero {
  readonly sendero = input.required<Sendero>();
  readonly favorito = input(false);
  readonly alternarFavorito = output<string>();

  protected alternar(): void {
    this.alternarFavorito.emit(this.sendero().id);
  }
}
