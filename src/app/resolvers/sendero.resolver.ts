import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CatalogoService } from '../servicios/catalogo.service';
import { Sendero } from '../modelos/sendero';

/**
 * Devuelve el sendero solicitado.
 *
 * - Si el catálogo cargó y el id no existe, redirige a la página de no encontrado.
 * - Si la carga HTTP falla, devuelve `null` para que el detalle muestre un
 *   estado de error con reintento, sin confundirlo con un sendero inexistente.
 */
export const senderoResolver: ResolveFn<Sendero | RedirectCommand | null> = (ruta) => {
  const catalogo = inject(CatalogoService);
  const router = inject(Router);
  const id = ruta.paramMap.get('id') ?? '';

  return catalogo.obtenerPorId$(id).pipe(
    map(
      (sendero) =>
        sendero ??
        new RedirectCommand(router.parseUrl('/no-encontrado'), {
          skipLocationChange: false,
        }),
    ),
    catchError(() => of(null)),
  );
};
