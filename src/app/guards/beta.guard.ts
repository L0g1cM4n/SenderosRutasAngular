import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { ConfigService } from '../servicios/config.service';

/**
 * Si la beta está desactivada devuelve false y la ruta no llega a coincidir,
 * por lo que la navegación continúa hasta la ruta comodín (404).
 */
export const betaGuard: CanMatchFn = () => inject(ConfigService).beta();
