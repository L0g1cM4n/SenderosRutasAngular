import { Routes } from '@angular/router';

const adminRoutes: Routes = [
  {
    path: '',
    title: 'Panel de guías · Club de Montaña Cumbre',
    loadComponent: () => import('./panel/panel').then((modulo) => modulo.Panel),
  },
];

export default adminRoutes;
