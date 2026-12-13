import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Refugio } from '../modelos/refugio';
import { RefugiosService } from '../servicios/refugios.service';

/**
 * Devuelve el refugio solicitado.
 *
 * - Si el id no existe, redirige al listado de refugios.
 * - Si la carga HTTP falla, devuelve `null` para que el detalle muestre un
 *   estado de error con reintento en lugar de dejar la navegación rota.
 */
export const refugioResolver: ResolveFn<Refugio | RedirectCommand | null> = (ruta) => {
  const refugios = inject(RefugiosService);
  const router = inject(Router);
  const id = ruta.paramMap.get('id') ?? '';

  return refugios.obtenerPorId$(id).pipe(
    map(
      (refugio) =>
        refugio ??
        new RedirectCommand(router.parseUrl('/refugios'), {
          skipLocationChange: false,
        }),
    ),
    catchError(() => of(null)),
  );
};
