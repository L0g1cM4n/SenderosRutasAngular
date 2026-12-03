import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { CriterioOrden, Dificultad } from '../../modelos/sendero';

@Component({
  selector: 'app-filtros',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filtros" role="group" aria-label="Filtros del catálogo">
      <div class="campo filtros__campo">
        <label [for]="'filtro-dificultad'">Dificultad</label>
        <select
          id="filtro-dificultad"
          class="control"
          [value]="dificultad()"
          (change)="cambiarDificultad($event)"
        >
          <option value="todas">Todas</option>
          <option value="baja">Baja</option>
          <option value="media">Media</option>
          <option value="alta">Alta</option>
        </select>
      </div>

      <div class="campo filtros__campo">
        <label for="filtro-region">Región</label>
        <select
          id="filtro-region"
          class="control"
          [value]="region()"
          (change)="cambiarRegion($event)"
        >
          <option value="">Todas las regiones</option>
          @for (nombre of regiones(); track nombre) {
            <option [value]="nombre">{{ nombre }}</option>
          }
        </select>
      </div>

      <div class="campo filtros__campo">
        <label for="filtro-orden">Ordenar por</label>
        <select id="filtro-orden" class="control" [value]="orden()" (change)="cambiarOrden($event)">
          <option value="nombre">Nombre (A–Z)</option>
          <option value="distancia">Distancia</option>
          <option value="duracion">Duración</option>
          <option value="desnivel">Desnivel</option>
          <option value="dificultad">Dificultad</option>
        </select>
      </div>

      <button type="button" class="btn btn--fantasma filtros__limpiar" (click)="limpiar.emit()">
        Limpiar filtros
      </button>
    </div>
  `,
  styleUrl: './filtros.css',
})
export class Filtros {
  readonly dificultad = model<Dificultad | 'todas'>('todas');
  readonly region = model('');
  readonly orden = model<CriterioOrden>('nombre');
  readonly regiones = input.required<readonly string[]>();
  readonly limpiar = output<void>();

  protected cambiarDificultad(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.dificultad.set(valor === 'baja' || valor === 'media' || valor === 'alta' ? valor : 'todas');
  }

  protected cambiarRegion(evento: Event): void {
    this.region.set((evento.target as HTMLSelectElement).value);
  }

  protected cambiarOrden(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    const permitidos: readonly CriterioOrden[] = [
      'nombre',
      'distancia',
      'duracion',
      'desnivel',
      'dificultad',
    ];
    if (permitidos.includes(valor as CriterioOrden)) {
      this.orden.set(valor as CriterioOrden);
    }
  }
}
