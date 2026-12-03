import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-mensaje-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="alerta alerta--error" role="alert">
      <span aria-hidden="true">⚠️</span>
      <div>
        <strong>Algo no ha ido bien.</strong>
        <p>{{ mensaje() }}</p>
        @if (mostrarReintento()) {
          <button type="button" class="btn btn--pequeno btn--secundario" (click)="reintentar.emit()">
            Reintentar
          </button>
        }
      </div>
    </div>
  `,
  styles: `
    .alerta p {
      margin: 0.2rem 0 0.6rem;
    }

    .alerta div {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
  `,
})
export class MensajeError {
  readonly mensaje = input.required<string>();
  readonly mostrarReintento = input(true);
  readonly reintentar = output<void>();
}
