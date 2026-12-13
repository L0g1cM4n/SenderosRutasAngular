import { Routes } from '@angular/router';
import { betaGuard } from './guards/beta.guard';
import { cambiosGuard } from './guards/cambios.guard';
import { favoritosGuard } from './guards/favoritos.guard';
import { sesionGuard } from './guards/sesion.guard';
import { refugioResolver } from './resolvers/refugio.resolver';
import { senderoResolver } from './resolvers/sendero.resolver';
import { reintentoOCambioDeRuta } from './router/reintento';

export const routes: Routes = [
  {
    path: '',
    title: 'Inicio · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/inicio/inicio').then((modulo) => modulo.Inicio),
  },
  {
    path: 'inicio',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: 'acerca',
    title: 'Acerca del club · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/acerca/acerca').then((modulo) => modulo.Acerca),
  },
  {
    path: 'senderos',
    title: 'Catálogo de senderos · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/senderos/senderos').then((modulo) => modulo.Senderos),
  },
  {
    path: 'senderos/:id',
    title: 'Detalle del sendero · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/detalle-sendero/detalle-sendero').then((modulo) => modulo.DetalleSendero),
    resolve: { sendero: senderoResolver },
    runGuardsAndResolvers: reintentoOCambioDeRuta,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'resumen',
      },
      {
        path: 'resumen',
        title: 'Resumen del sendero · Club de Montaña Cumbre',
        loadComponent: () =>
          import('./paginas/detalle-sendero/resumen/resumen').then((modulo) => modulo.Resumen),
        resolve: { sendero: senderoResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
      {
        path: 'fotos',
        title: 'Fotografías del sendero · Club de Montaña Cumbre',
        loadComponent: () => import('./paginas/detalle-sendero/fotos/fotos'),
        resolve: { sendero: senderoResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
      {
        path: 'mapa',
        title: 'Mapa del sendero · Club de Montaña Cumbre',
        loadComponent: () => import('./paginas/detalle-sendero/mapa/mapa'),
        resolve: { sendero: senderoResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
      {
        path: 'opiniones',
        title: 'Opiniones del sendero · Club de Montaña Cumbre',
        loadComponent: () =>
          import('./paginas/detalle-sendero/opiniones/opiniones').then(
            (modulo) => modulo.Opiniones,
          ),
        resolve: { sendero: senderoResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
      {
        path: 'planear',
        title: 'Planificar la salida · Club de Montaña Cumbre',
        loadComponent: () =>
          import('./paginas/detalle-sendero/planear/planear').then((modulo) => modulo.Planear),
        resolve: { sendero: senderoResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
        canDeactivate: [cambiosGuard],
      },
    ],
  },
  {
    path: 'favoritos',
    title: 'Mis senderos favoritos · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/favoritos/favoritos').then((modulo) => modulo.Favoritos),
    canActivate: [favoritosGuard],
  },
  {
    path: 'regiones/:region',
    title: 'Senderos por región · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/por-region/por-region').then((modulo) => modulo.PorRegion),
  },
  {
    path: 'refugios',
    title: 'Refugios del club · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/refugios/refugios').then((modulo) => modulo.Refugios),
  },
  {
    path: 'refugios/:id',
    title: 'Detalle del refugio · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/detalle-refugio/detalle-refugio').then((modulo) => modulo.DetalleRefugio),
    resolve: { refugio: refugioResolver },
    runGuardsAndResolvers: reintentoOCambioDeRuta,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'resumen',
      },
      {
        path: 'resumen',
        title: 'Resumen del refugio · Club de Montaña Cumbre',
        loadComponent: () =>
          import('./paginas/detalle-refugio/resumen/resumen').then(
            (modulo) => modulo.ResumenRefugio,
          ),
        resolve: { refugio: refugioResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
      {
        path: 'servicios',
        title: 'Servicios del refugio · Club de Montaña Cumbre',
        loadComponent: () =>
          import('./paginas/detalle-refugio/servicios/servicios').then(
            (modulo) => modulo.ServiciosRefugio,
          ),
        resolve: { refugio: refugioResolver },
        runGuardsAndResolvers: reintentoOCambioDeRuta,
      },
    ],
  },
  {
    path: 'guia',
    title: 'Guía de seguridad · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/guia-seguridad/guia-seguridad').then((modulo) => modulo.GuiaSeguridad),
  },
  {
    path: 'ayuda',
    redirectTo: 'guia',
    pathMatch: 'full',
  },
  {
    path: 'contacto',
    title: 'Contacto · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/contacto/contacto').then((modulo) => modulo.Contacto),
    canDeactivate: [cambiosGuard],
  },
  {
    path: 'login',
    title: 'Acceso de socios · Club de Montaña Cumbre',
    loadComponent: () => import('./paginas/login/login').then((modulo) => modulo.Login),
  },
  {
    path: 'admin',
    title: 'Panel de guías · Club de Montaña Cumbre',
    canActivate: [sesionGuard],
    loadChildren: () => import('./admin/admin.routes'),
  },
  {
    path: 'mapa-3d',
    title: 'Mapa 3D beta · Club de Montaña Cumbre',
    canMatch: [betaGuard],
    loadComponent: () => import('./paginas/mapa-3d/mapa-3d').then((modulo) => modulo.Mapa3D),
  },
  {
    path: 'no-encontrado',
    title: 'Página no encontrada · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/no-encontrada/no-encontrada').then((modulo) => modulo.NoEncontrada),
  },
  {
    path: '**',
    title: 'Página no encontrada · Club de Montaña Cumbre',
    loadComponent: () =>
      import('./paginas/no-encontrada/no-encontrada').then((modulo) => modulo.NoEncontrada),
  },
];
