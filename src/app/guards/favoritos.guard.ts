import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../servicios/auth.service';

/**
 * Los favoritos se guardan en el navegador, pero la sección se protege
 * para demostrar el flujo de acceso con sesión y retorno a la URL pedida.
 */
export const favoritosGuard: CanActivateFn = (_ruta, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.autenticado()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: estado.url, motivo: 'favoritos' },
  });
};
