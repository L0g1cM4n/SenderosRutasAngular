# SENDEROS 2.0 — Club de Montaña Cumbre

Aplicación web SPA construida con **Angular 22** para explorar rutas de montaña, consultar refugios, guardar favoritos, leer opiniones y planificar salidas. Todos los datos geográficos, rutas, refugios y cuentas son **ficticios** y tienen fines académicos.

![Inicio de Senderos 2.0](docs/evidencias/inicio.jpeg)

## Arranque rápido

Requisitos: probado con Node.js `v24.15.0` y npm 11+. `package.json` no declara el campo `engines`, por lo que no hay un rango oficial de versiones.

```bash
npm install
npm start
```

Abre `http://localhost:4200/`.

### Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Visitante | `visitante@cumbre.demo` | `cumbre2026` |
| Guía | `guia@cumbre.demo` | `cumbre2026` |

> La autenticación es **solo de cliente**, no existe backend de identidad y no debe usarse como ejemplo de seguridad real. Consulta `docs/NOTAS-VERSION.md` y `docs/ARQUITECTURA.md`.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Servidor de desarrollo en `http://localhost:4200/`. |
| `npm run build` | Build de producción en `dist/senderos/browser`. |
| `npm test -- --watch=false` | Pruebas unitarias con Vitest (sin modo vigilancia). |
| `npm run watch` | Build de desarrollo en modo vigilancia. |

La última ejecución registrada en [`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md) §9 es de **34 archivos de prueba y 146 pruebas**. El build de producción da **322,49 kB brutos / 86,09 kB de transferencia** y **32 chunks perezosos**.

## Rutas principales

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio, destacados, reto de mochila, refugios y seguridad. |
| `/inicio` | Redirección a la portada (`pathMatch: 'full'`). |
| `/acerca` | Página informativa sobre el club. |
| `/senderos` | Catálogo con búsqueda, filtros y orden sincronizados con la URL. |
| `/senderos/:id` | Detalle con resumen, fotos, mapa, opiniones y planificación. |
| `/regiones/:region` | Senderos filtrados por región. |
| `/favoritos` | Rutas guardadas; requiere al menos un favorito y avisa si no hay ninguno. |
| `/refugios` | Listado de refugios cargado con `httpResource`. |
| `/refugios/:id` | Detalle del refugio con resolver y `RedirectCommand` si no existe. |
| `/refugios/:id/resumen` | Resumen del refugio (pestaña por defecto). |
| `/refugios/:id/servicios` | Servicios y agua potable del refugio. |
| `/guia` | Guía de seguridad y lista de comprobación. |
| `/ayuda` | Redirección permanente a `/guia` (`pathMatch: 'full'`). |
| `/contacto` | Formulario de contacto con Signal Forms y guard de cambios. |
| `/login` | Acceso de demostración y activación de la beta. |
| `/admin` | Panel de guías con `loadChildren` y `sesionGuard`. |
| `/mapa-3d` | Vista beta protegida solo con `canMatch`; no exige sesión. |
| `/no-encontrado` | Página 404 explícita. |
| `/**` | Página 404 para rutas desconocidas. |

## Estructura

```text
src/app/
  admin/           rutas y panel de guías (carga diferida con loadChildren)
  componentes/     componentes reutilizables (tarjetas, navbar, footer, estados)
  datos/           constantes del club y cuentas demo
  guards/          sesión, favoritos por cantidad, beta y cambios sin guardar
  modelos/         tipos TypeScript de senderos, refugios, opiniones y usuarios
  paginas/         páginas, detalle del sendero y pestañas hijas del refugio
  resolvers/       resolución de sendero y refugio
  servicios/       estado con signals, HTTP (httpResource) y persistencia local
public/
  datos/           JSON de senderos, refugios y opiniones
  imagenes/        SVG de respaldo locales
docs/              documentación, matriz de requisitos y evidencias
```

## Documentación

- [`docs/README.md`](docs/README.md): guía de uso y despliegue.
- [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md): decisiones, flujo de datos y rutas.
- [`docs/BITACORA.md`](docs/BITACORA.md): fases, commits y problemas resueltos.
- [`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md): resultados reales de tests, build y navegador.
- [`docs/NOTAS-VERSION.md`](docs/NOTAS-VERSION.md): versiones y compatibilidad.
- [`docs/MATRIZ-REQUISITOS.md`](docs/MATRIZ-REQUISITOS.md): trazabilidad de los 99 requisitos de la auditoría.

## Despliegue

El build genera una SPA estática en `dist/senderos/browser`. Para servidores estáticos hay que redirigir las rutas desconocidas a `index.html`:

- **Netlify**: `public/_redirects` se copia al build con `/* /index.html 200`.
- **Vercel**: `vercel.json` define `outputDirectory` y la reescritura SPA.
- **Nginx**: `try_files $uri $uri/ /index.html;`.

## Aviso

Los senderos, refugios, coordenadas, mapas, opiniones y cuentas son ficticios. Las fotografías se cargan desde Unsplash y tienen respaldo local en `public/imagenes/`. No uses esta aplicación para navegar por montaña real.
