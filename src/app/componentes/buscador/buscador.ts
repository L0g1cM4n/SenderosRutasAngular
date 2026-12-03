import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'app-buscador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="buscador">
      <span class="buscador__icono" aria-hidden="true">🔍</span>
      <label class="visualmente-oculto" [for]="idCampo()">{{ etiqueta() }}</label>
      <input
        [id]="idCampo()"
        type="search"
        class="control buscador__campo"
        [placeholder]="placeholder()"
        [value]="valor()"
        (input)="alEscribir($event)"
      />
      @if (valor()) {
        <button type="button" class="buscador__limpiar" (click)="limpiar()" aria-label="Borrar búsqueda">
          ✕
        </button>
      }
    </div>
  `,
  styleUrl: './buscador.css',
})
export class Buscador {
  readonly valor = model('');
  readonly etiqueta = input('Buscar senderos');
  readonly placeholder = input('Buscar por nombre o región…');
  readonly idCampo = input('buscador-senderos');

  protected alEscribir(evento: Event): void {
    const objetivo = evento.target as HTMLInputElement;
    this.valor.set(objetivo.value);
  }

  protected limpiar(): void {
    this.valor.set('');
  }
}
