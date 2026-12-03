import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { map } from 'rxjs';
import { CatalogoService } from '../servicios/catalogo.service';
import { Sendero } from '../modelos/sendero';

export const senderoResolver: ResolveFn<Sendero | null> = (ruta) => {
  const catalogo = inject(CatalogoService);
  const id = ruta.paramMap.get('id') ?? '';
  return catalogo.obtenerPorId$(id).pipe(map((sendero) => sendero ?? null));
};
