import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vacio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="vacio">
      <span class="vacio__icono" aria-hidden="true">{{ icono() }}</span>
      <h3>{{ titulo() }}</h3>
      <p>{{ texto() }}</p>
      <ng-content />
    </div>
  `,
  styleUrl: './estado-vacio.css',
})
export class EstadoVacio {
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
  readonly icono = input('🧭');
}
