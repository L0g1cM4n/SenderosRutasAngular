import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FavoritosService } from '../servicios/favoritos.service';

/**
 * Los favoritos viven en el navegador, así que la sección depende de la
 * cantidad guardada y no de la sesión. Sin favoritos se vuelve al catálogo
 * con un aviso comprensible para la persona.
 */
export const favoritosGuard: CanActivateFn = () => {
  const favoritos = inject(FavoritosService);
  const router = inject(Router);

  if (favoritos.total() > 0) {
    return true;
  }

  return router.createUrlTree(['/senderos'], {
    queryParams: { aviso: 'sin-favoritos' },
  });
};
