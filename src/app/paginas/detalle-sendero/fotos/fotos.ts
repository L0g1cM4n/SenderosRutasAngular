import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FotoSendero, Sendero } from '../../../modelos/sendero';
import { ImagenConFallback } from '../../../componentes/imagen-con-fallback/imagen-con-fallback';

@Component({
  selector: 'app-fotos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ImagenConFallback],
  templateUrl: './fotos.html',
  styleUrl: './fotos.css',
  host: {
    '(document:keydown.escape)': 'cerrar()',
  },
})
export default class Fotos {
  readonly sendero = input<Sendero | null>(null);
  protected readonly activa = signal<FotoSendero | null>(null);

  protected abrir(foto: FotoSendero): void {
    this.activa.set(foto);
  }

  protected cerrar(): void {
    this.activa.set(null);
  }
}
