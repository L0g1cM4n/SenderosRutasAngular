import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Refugio } from '../modelos/refugio';
import { RefugiosService } from '../servicios/refugios.service';

export const refugioResolver: ResolveFn<Refugio | RedirectCommand> = (ruta) => {
  const refugios = inject(RefugiosService);
  const router = inject(Router);
  const id = ruta.paramMap.get('id') ?? '';

  return refugios.obtenerPorId$(id).pipe(
    map((refugio) => {
      if (!refugio) {
        return new RedirectCommand(router.parseUrl('/refugios'), {
          skipLocationChange: false,
        });
      }
      return refugio;
    }),
  );
};
