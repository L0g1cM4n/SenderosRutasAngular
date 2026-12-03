# SENDEROS 2.0 — Club de Montaña Cumbre

Aplicación web SPA construida con **Angular 22** para explorar rutas de montaña, consultar refugios, guardar favoritos, leer opiniones y planificar salidas. Todos los datos geográficos, rutas, refugios y cuentas son **ficticios** y tienen fines académicos.

![Inicio de Senderos 2.0](docs/evidencias/inicio.jpeg)

## Arranque rápido

Requisitos: Node.js `^22.22.3`, `^24.15.0` o `^26`, npm 11+.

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

## Rutas principales

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio, destacados, reto de mochila, refugios y seguridad. |
| `/senderos` | Catálogo con búsqueda, filtros y orden sincronizados con la URL. |
| `/senderos/:id` | Detalle con resumen, fotos, mapa, opiniones y planificación. |
| `/favoritos` | Rutas guardadas; requiere sesión. |
| `/refugios` | Listado de refugios cargado con `httpResource`. |
| `/refugios/:id` | Detalle del refugio con resolver y `RedirectCommand` si no existe. |
| `/guia` | Guía de seguridad y lista de comprobación. |
| `/ayuda` | Redirección permanente a `/guia` (`pathMatch: 'full'`). |
| `/contacto` | Formulario de contacto con Signal Forms. |
| `/login` | Acceso de demostración y activación de la beta. |
| `/mapa-3d` | Vista beta protegida con `canMatch`; requiere sesión y beta activa. |
| `/**` | Página 404. |

## Estructura

```text
src/app/
  componentes/     componentes reutilizables (tarjetas, navbar, footer, estados)
  datos/           constantes del club y cuentas demo
  guardas/         sesion, favoritos, beta y cambios sin guardar
  modelos/         tipos TypeScript de senderos, refugios, opiniones y usuarios
  paginas/         páginas y páginas hijas del detalle
  resolvers/       resolución de sendero y refugio
  servicios/       estado con signals, HTTP y persistencia local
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
- [`docs/MATRIZ-REQUISITOS.md`](docs/MATRIZ-REQUISITOS.md): trazabilidad de los 11 niveles.

## Despliegue

El build genera una SPA estática en `dist/senderos/browser`. Para servidores estáticos hay que redirigir las rutas desconocidas a `index.html`:

- **Netlify**: `public/_redirects` se copia al build con `/* /index.html 200`.
- **Vercel**: `vercel.json` define `outputDirectory` y la reescritura SPA.
- **Nginx**: `try_files $uri $uri/ /index.html;`.

## Aviso

Los senderos, refugios, coordenadas, mapas, opiniones y cuentas son ficticios. Las fotografías se cargan desde Unsplash y tienen respaldo local en `public/imagenes/`. No uses esta aplicación para navegar por montaña real.
