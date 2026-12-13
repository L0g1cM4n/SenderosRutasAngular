import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Refugio } from '../../../modelos/refugio';

@Component({
  selector: 'app-resumen-refugio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './resumen.html',
  styleUrl: './resumen.css',
})
export class ResumenRefugio {
  readonly refugio = input<Refugio | null>(null);
}
