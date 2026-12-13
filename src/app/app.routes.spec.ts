import { Route } from '@angular/router';
import { routes } from './app.routes';
import { betaGuard } from './guards/beta.guard';
import { cambiosGuard } from './guards/cambios.guard';
import { favoritosGuard } from './guards/favoritos.guard';
import { sesionGuard } from './guards/sesion.guard';
import { refugioResolver } from './resolvers/refugio.resolver';
import { senderoResolver } from './resolvers/sendero.resolver';
import { reintentoOCambioDeRuta } from './router/reintento';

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
      'inicio',
      'acerca',
      'regiones/:region',
      'senderos',
      'senderos/:id',
      'favoritos',
      'refugios',
      'refugios/:id',
      'guia',
      'contacto',
      'login',
      'admin',
      'mapa-3d',
      '**',
    ]) {
      expect(rutas).toContain(path);
    }
  });

  it('redirige /inicio a la portada con coincidencia completa', () => {
    const inicio = ruta('inicio');

    expect(inicio.redirectTo).toBe('');
    expect(inicio.pathMatch).toBe('full');
  });

  it('redirige /ayuda a /guia con coincidencia completa', () => {
    const ayuda = ruta('ayuda');

    expect(ayuda.redirectTo).toBe('guia');
    expect(ayuda.pathMatch).toBe('full');
  });

  it('deja la ruta comodín en última posición', () => {
    expect(routes[routes.length - 1].path).toBe('**');
  });

  it('incluye la redirección y las cinco secciones hijas del detalle del sendero', () => {
    const detalle = ruta('senderos/:id');
    const hijas = detalle.children?.map((candidata) => candidata.path) ?? [];

    expect(hijas).toEqual(['', 'resumen', 'fotos', 'mapa', 'opiniones', 'planear']);
    expect(detalle.resolve?.['sendero']).toBe(senderoResolver);
    expect(detalle.runGuardsAndResolvers).toBe(reintentoOCambioDeRuta);
    expect(
      detalle.children?.find((candidata) => candidata.path === 'planear')?.canDeactivate,
    ).toContain(cambiosGuard);

    const vacia = detalle.children?.find((candidata) => candidata.path === '');
    expect(vacia?.redirectTo).toBe('resumen');
    expect(vacia?.pathMatch).toBe('full');

    for (const hija of detalle.children ?? []) {
      if (hija.resolve?.['sendero']) {
        expect(hija.runGuardsAndResolvers).toBe(reintentoOCambioDeRuta);
      }
    }
  });

  it('protege favoritos con su guard y deja el mapa 3D solo con beta', () => {
    expect(ruta('favoritos').canActivate).toContain(favoritosGuard);
    expect(ruta('mapa-3d').canMatch).toContain(betaGuard);
    expect(ruta('mapa-3d').canActivate).toBeUndefined();
  });

  it('protege la salida de contacto con el guard de cambios', () => {
    expect(ruta('contacto').canDeactivate).toContain(cambiosGuard);
  });

  it('protege /admin con sesión y carga sus rutas de forma diferida', () => {
    const admin = ruta('admin');

    expect(admin.canActivate).toContain(sesionGuard);
    expect(typeof admin.loadChildren).toBe('function');
    expect(admin.loadComponent).toBeUndefined();
  });

  it('resuelve el refugio del detalle', () => {
    expect(ruta('refugios/:id').resolve?.['refugio']).toBe(refugioResolver);
  });

  it('incluye la redirección y las secciones hijas del detalle del refugio', () => {
    const detalle = ruta('refugios/:id');
    const hijas = detalle.children?.map((candidata) => candidata.path) ?? [];

    expect(hijas).toEqual(['', 'resumen', 'servicios']);
    expect(detalle.resolve?.['refugio']).toBe(refugioResolver);
    expect(detalle.runGuardsAndResolvers).toBe(reintentoOCambioDeRuta);

    const vacia = detalle.children?.find((candidata) => candidata.path === '');
    expect(vacia?.redirectTo).toBe('resumen');
    expect(vacia?.pathMatch).toBe('full');

    for (const hija of detalle.children ?? []) {
      if (hija.resolve?.['refugio']) {
        expect(hija.runGuardsAndResolvers).toBe(reintentoOCambioDeRuta);
        expect(typeof hija.loadComponent).toBe('function');
      }
    }
  });

  it('carga todas las páginas de forma perezosa', () => {
    for (const candidata of routes.filter((ruta) => ruta.redirectTo === undefined)) {
      const perezosa =
        typeof candidata.loadComponent === 'function' ||
        typeof candidata.loadChildren === 'function';
      expect(perezosa, `La ruta ${candidata.path} no es perezosa`).toBe(true);
    }
  });
});
