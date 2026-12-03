import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-indicador-carga',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="carga" role="status" aria-live="polite">
      <span class="spinner" aria-hidden="true"></span>
      <span>{{ mensaje() }}</span>
    </div>
  `,
  styleUrl: './indicador-carga.css',
})
export class IndicadorCarga {
  readonly mensaje = input('Cargando contenido…');
}
