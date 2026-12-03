import { Route } from '@angular/router';
import { routes } from './app.routes';
import { betaGuard } from './guards/beta.guard';
import { cambiosGuard } from './guards/cambios.guard';
import { favoritosGuard } from './guards/favoritos.guard';
import { sesionGuard } from './guards/sesion.guard';
import { refugioResolver } from './resolvers/refugio.resolver';
import { senderoResolver } from './resolvers/sendero.resolver';

function ruta(path: string): Route {
  const encontrada = routes.find((candidata) => candidata.path === path);
  expect(encontrada, `No existe la ruta ${path}`).toBeDefined();
  return encontrada as Route;
}

describe('app.routes', () => {
  it('incluye todas las páginas obligatorias', () => {
    const rutas = routes.map((candidata) => candidata.path);

    for (const path of [
      '',
      'senderos',
      'senderos/:id',
      'favoritos',
      'refugios',
      'refugios/:id',
      'guia',
      'contacto',
      'login',
      'mapa-3d',
      '**',
    ]) {
      expect(rutas).toContain(path);
    }
  });

  it('redirige /ayuda a /guia con coincidencia completa', () => {
    const ayuda = ruta('ayuda');

    expect(ayuda.redirectTo).toBe('guia');
    expect(ayuda.pathMatch).toBe('full');
  });

  it('deja la ruta comodín en última posición', () => {
    expect(routes[routes.length - 1].path).toBe('**');
  });

  it('incluye las cinco secciones hijas del detalle del sendero', () => {
    const detalle = ruta('senderos/:id');
    const hijas = detalle.children?.map((candidata) => candidata.path) ?? [];

    expect(hijas).toEqual(['', 'fotos', 'mapa', 'opiniones', 'planear']);
    expect(detalle.resolve?.['sendero']).toBe(senderoResolver);
    expect(detalle.children?.find((candidata) => candidata.path === 'planear')?.canDeactivate).toContain(
      cambiosGuard,
    );
  });

  it('protege favoritos con su guard y el mapa 3D con sesión y beta', () => {
    expect(ruta('favoritos').canActivate).toContain(favoritosGuard);
    expect(ruta('mapa-3d').canMatch).toContain(betaGuard);
    expect(ruta('mapa-3d').canActivate).toContain(sesionGuard);
  });

  it('resuelve el refugio del detalle', () => {
    expect(ruta('refugios/:id').resolve?.['refugio']).toBe(refugioResolver);
  });

  it('carga todas las páginas de forma perezosa', () => {
    for (const candidata of routes.filter((ruta) => ruta.redirectTo === undefined)) {
      expect(typeof candidata.loadComponent).toBe('function');
    }
  });
});
