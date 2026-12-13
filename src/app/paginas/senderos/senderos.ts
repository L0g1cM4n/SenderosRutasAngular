import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CriterioOrden, Dificultad, Sendero } from '../../modelos/sendero';
import { CatalogoService } from '../../servicios/catalogo.service';
import { FavoritosService } from '../../servicios/favoritos.service';
import { Buscador } from '../../componentes/buscador/buscador';
import { EstadoVacio } from '../../componentes/estado-vacio/estado-vacio';
import { Filtros } from '../../componentes/filtros/filtros';
import { IndicadorCarga } from '../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../componentes/mensaje-error/mensaje-error';
import { TarjetaSendero } from '../../componentes/tarjeta-sendero/tarjeta-sendero';

const CRITERIOS: readonly CriterioOrden[] = [
  'nombre',
  'distancia',
  'duracion',
  'desnivel',
  'dificultad',
];

@Component({
  selector: 'app-senderos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    Buscador,
    Filtros,
    TarjetaSendero,
    IndicadorCarga,
    MensajeError,
    EstadoVacio,
  ],
  templateUrl: './senderos.html',
  styleUrl: './senderos.css',
})
export class Senderos {
  /** Llega desde la URL cuando el guard de favoritos devuelve al catálogo. */
  readonly aviso = input<string>();

  protected readonly catalogo = inject(CatalogoService);
  private readonly favoritos = inject(FavoritosService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly texto = signal('');
  protected readonly dificultad = signal<Dificultad | 'todas'>('todas');
  protected readonly region = signal('');
  protected readonly orden = signal<CriterioOrden>('nombre');

  protected readonly cargando = this.catalogo.cargando;
  protected readonly error = this.catalogo.error;
  protected readonly regiones = this.catalogo.regiones;
  protected readonly filtrados = computed<readonly Sendero[]>(() =>
    this.catalogo.filtrar({
      texto: this.texto(),
      dificultad: this.dificultad(),
      region: this.region(),
      orden: this.orden(),
    }),
  );
  protected readonly hayFiltros = computed(
    () =>
      this.texto() !== '' ||
      this.dificultad() !== 'todas' ||
      this.region() !== '' ||
      this.orden() !== 'nombre',
  );

  constructor() {
    this.catalogo.cargar();
    this.ruta.queryParamMap.pipe(takeUntilDestroyed()).subscribe((parametros) => {
      this.texto.set(parametros.get('q') ?? '');
      const dificultad = parametros.get('dificultad');
      this.dificultad.set(
        dificultad === 'baja' || dificultad === 'media' || dificultad === 'alta'
          ? dificultad
          : 'todas',
      );
      this.region.set(parametros.get('region') ?? '');
      const orden = parametros.get('orden');
      this.orden.set(esCriterio(orden) ? orden : 'nombre');
    });
  }

  protected cambiarTexto(valor: string): void {
    this.texto.set(valor);
    this.sincronizarUrl();
  }

  protected cambiarDificultad(valor: Dificultad | 'todas'): void {
    this.dificultad.set(valor);
    this.sincronizarUrl();
  }

  protected cambiarRegion(valor: string): void {
    this.region.set(valor);
    this.sincronizarUrl();
  }

  protected cambiarOrden(valor: CriterioOrden): void {
    this.orden.set(valor);
    this.sincronizarUrl();
  }

  protected limpiarFiltros(): void {
    this.texto.set('');
    this.dificultad.set('todas');
    this.region.set('');
    this.orden.set('nombre');
    void this.router.navigate([], { relativeTo: this.ruta, queryParams: {} });
  }

  protected alternarFavorito(id: string): void {
    this.favoritos.alternar(id);
  }

  protected esFavorito(id: string): boolean {
    return this.favoritos.esFavorito(id);
  }

  private sincronizarUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.ruta,
      queryParams: {
        q: this.texto() || null,
        dificultad: this.dificultad() === 'todas' ? null : this.dificultad(),
        region: this.region() || null,
        orden: this.orden() === 'nombre' ? null : this.orden(),
      },
      replaceUrl: true,
    });
  }
}

function esCriterio(valor: string | null): valor is CriterioOrden {
  return valor !== null && CRITERIOS.includes(valor as CriterioOrden);
}
