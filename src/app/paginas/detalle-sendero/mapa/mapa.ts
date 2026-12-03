import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Sendero } from '../../../modelos/sendero';

@Component({
  selector: 'app-mapa',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export default class Mapa {
  readonly sendero = input<Sendero | null>(null);

  protected readonly perfil = computed(() => {
    const sendero = this.sendero();
    if (!sendero) {
      return '';
    }
    const alturas = [0.08, 0.14, 0.1, 0.24, 0.38, 0.32, 0.5, 0.64, 0.58, 0.78, 0.92, 1];
    return alturas
      .map((altura, indice) => {
        const x = 20 + (indice / (alturas.length - 1)) * 760;
        const y = 170 - altura * 140;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  });

  protected readonly altitudMaxima = computed(() => 1180 + (this.sendero()?.desnivelM ?? 0));
}
