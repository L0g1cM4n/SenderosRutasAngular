import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly _beta = signal(false);

  readonly beta = this._beta.asReadonly();

  activarBeta(): void {
    this._beta.set(true);
  }

  desactivarBeta(): void {
    this._beta.set(false);
  }

  alternarBeta(): void {
    this._beta.update((valor) => !valor);
  }
}
