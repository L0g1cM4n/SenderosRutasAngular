import { CanDeactivateFn } from '@angular/router';

export interface ConCambios {
  tieneCambios(): boolean;
}

export const cambiosGuard: CanDeactivateFn<ConCambios> = (componente) => {
  if (!componente?.tieneCambios()) {
    return true;
  }
  return window.confirm(
    'Tienes cambios sin guardar. ¿Quieres abandonar la página y perderlos?',
  );
};
