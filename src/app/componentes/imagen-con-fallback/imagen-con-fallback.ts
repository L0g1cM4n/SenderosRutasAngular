import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';

@Component({
  selector: 'app-imagen-con-fallback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <img
      [src]="fuente()"
      [alt]="alt()"
      [attr.loading]="prioridad() ? 'eager' : 'lazy'"
      [attr.fetchpriority]="prioridad() ? 'high' : 'auto'"
      (error)="alFallar()"
    />
  `,
  styleUrl: './imagen-con-fallback.css',
})
export class ImagenConFallback {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly fallback = input('imagenes/fallback-sendero.svg');
  readonly prioridad = input(false);

  private readonly fallo = signal(false);
  protected readonly fuente = computed(() => (this.fallo() ? this.fallback() : this.src()));

  constructor() {
    effect(() => {
      this.src();
      this.fallo.set(false);
    });
  }

  protected alFallar(): void {
    if (!this.fallo()) {
      this.fallo.set(true);
    }
  }
}
