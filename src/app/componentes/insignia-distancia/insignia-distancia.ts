import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-insignia-distancia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './insignia-distancia.html',
  styleUrl: './insignia-distancia.css',
})
export class InsigniaDistancia {
  readonly km = input.required<number>();
}
