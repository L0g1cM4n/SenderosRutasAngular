# Matriz de requisitos

Trazabilidad de los 11 niveles del proyecto **SENDEROS 2.0** con la implementación real y su evidencia.

Leyenda: **Cumplido** · **Parcial** (con limitación documentada) · **No aplica**.

## Nivel 1 — Entorno y proyecto Angular 22

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Angular 22.x | Angular 22.3.2 | `package.json`, `package-lock.json` | Cumplido |
| TypeScript `>=6.0 <6.1` | `~6.0.2` → 6.0.3 | `package.json` | Cumplido |
| Node compatible | v24.15.0 | Entorno y `package.json` | Cumplido |
| npm | 11.12.1 | `package-lock.json` | Cumplido |
| RxJS 7.8 | 7.8.2 | `package.json` | Cumplido |
| Vitest, no Jest | Vitest 5.1.2 | `angular.json`, tests | Cumplido |
| Proyecto standalone y zoneless | `provideZonelessChangeDetection` por defecto | `app.config.ts` | Cumplido |
| Scripts de arranque, test y build | `start`, `test`, `build`, `watch` | `package.json` | Cumplido |

## Nivel 2 — Componentes standalone y comunicación

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Componentes standalone | Todos con `standalone` implícito y `imports` | `src/app/componentes/`, `src/app/paginas/` | Cumplido |
| `input()` e `input.required()` | Tarjetas, imágenes, estados, detalle | `tarjeta-sendero.ts`, `tarjeta-refugio.ts` | Cumplido |
| `output()` | Tarjetas, buscador, filtros | `tarjeta-sendero.ts`, `filtros.ts` | Cumplido |
| `model()` | Buscador y filtros | `buscador.ts`, `filtros.ts` | Cumplido |
| Componentes reutilizables | 10 componentes UI | `src/app/componentes/` | Cumplido |
| `@if`, `@for`, `@switch` | Plantillas de páginas y listados | `*.html` | Cumplido |
| Sin `any` | Búsqueda en `src` sin coincidencias | `src/**/*.ts` | Cumplido |

## Nivel 3 — Signals y estado derivado

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| `signal()` para estado | Servicios y componentes | `favoritos.service.ts`, `planear.ts` | Cumplido |
| `computed()` para derivados | Totales, filtros, media, regiones | `catalogo.service.ts`, `opiniones.service.ts` | Cumplido |
| Signals de solo lectura | `asReadonly()` en servicios | `favoritos.service.ts`, `auth.service.ts` | Cumplido |
| Sin mutación externa de signals | Métodos públicos en servicios | Servicios de estado | Cumplido |
| Estado compartido sin store externo | Servicios inyectables | `src/app/servicios/` | Cumplido |

## Nivel 4 — Rutas, navegación y carga perezosa

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Página de inicio | `Inicio` | `paginas/inicio/` | Cumplido |
| Catálogo | `Senderos` | `paginas/senderos/` | Cumplido |
| Detalle con hijos | `DetalleSendero` + 5 secciones | `paginas/detalle-sendero/` | Cumplido |
| Favoritos | `Favoritos` | `paginas/favoritos/` | Cumplido |
| Refugios y detalle | `Refugios`, `DetalleRefugio` | `paginas/refugios/`, `paginas/detalle-refugio/` | Cumplido |
| Guía | `GuiaSeguridad` | `paginas/guia-seguridad/` | Cumplido |
| Login | `Login` | `paginas/login/` | Cumplido |
| Mapa 3D | `Mapa3D` | `paginas/mapa-3d/` | Cumplido |
| 404 | `NoEncontrada` | `paginas/no-encontrada/` | Cumplido |
| `/ayuda` → `/guia` | Redirección con `pathMatch: 'full'` | `app.routes.ts` | Cumplido |
| Comodín al final | Ruta `**` última | `app.routes.ts` | Cumplido |
| Lazy loading | `loadComponent` en todas | `app.routes.ts` | Cumplido |
| Títulos por ruta | `title` en cada ruta | `app.routes.ts` | Cumplido |
| Input binding de parámetros | `withComponentInputBinding()` | `app.config.ts` | Cumplido |
| Scroll y anclas | `withInMemoryScrolling()` | `app.config.ts` | Cumplido |

## Nivel 5 — Datos y acceso HTTP

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Datos en `public/datos/*.json` | 8 senderos, 6 refugios, 18 opiniones | `public/datos/` | Cumplido |
| `httpResource` para refugios | `RefugiosService` | `refugios.service.ts` | Cumplido |
| Servicio de catálogo | Carga única y filtros | `catalogo.service.ts` | Cumplido |
| Servicio de opiniones | Carga, media y alta | `opiniones.service.ts` | Cumplido |
| Manejo de carga y error | Señales y componentes de estado | `refugios.ts`, `indicador-carga`, `mensaje-error` | Cumplido |
| Reintento de peticiones | Botón de reintento | `mensaje-error.ts`, `refugios.html` | Cumplido |
| Tests HTTP sin peticiones pendientes | `HttpTestingController` | `*.service.spec.ts` | Cumplido |

## Nivel 6 — Formularios con Signal Forms

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| `form()` | Contacto, opiniones y planear | `contacto.ts`, `opiniones.ts`, `planear.ts` | Cumplido |
| `[formRoot]` | Formularios de las tres páginas | `*.html` | Cumplido |
| `[formField]` | Todos los campos | `*.html` | Cumplido |
| `required` | Campos obligatorios | Schemas de formulario | Cumplido |
| `email` | Correo de contacto y plan | `contacto.ts`, `planear.ts` | Cumplido |
| `minLength` / `maxLength` | Mensaje, comentario y observaciones | Schemas | Cumplido |
| `min` / `max` | Puntuación y participantes | `opiniones.ts`, `planear.ts` | Cumplido |
| `touched()` / `errors()` | Visualización de errores | Plantillas y helpers | Cumplido |
| Reset tras envío | `formulario().reset(...)` | `contacto.ts`, `opiniones.ts`, `planear.ts` | Cumplido |
| Sin formularios sin validar | Envío solo con datos válidos | Tests de formularios | Cumplido |

## Nivel 7 — Guards y resolvers

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| `sesionGuard` con `returnUrl` | Redirige a login con destino seguro | `sesion.guard.ts` | Cumplido |
| `favoritosGuard` | Protege `/favoritos` | `favoritos.guard.ts` | Cumplido |
| `betaGuard` como `CanMatchFn` | `inject(ConfigService).beta()` | `beta.guard.ts` | Cumplido |
| `cambiosGuard` como `CanDeactivateFn` | `ConCambios` + `window.confirm` | `cambios.guard.ts` | Cumplido |
| Resolver de sendero | `senderoResolver` | `sendero.resolver.ts` | Cumplido |
| Resolver de refugio con `RedirectCommand` | Redirige a `/refugios` si no existe | `refugio.resolver.ts` | Cumplido |
| Tests de guards y resolvers | 6 archivos | `guards/*.spec.ts`, `resolvers/*.spec.ts` | Cumplido |

## Nivel 8 — Persistencia y estado de usuario

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Favoritos persistentes | `senderos.favoritos.v1` | `favoritos.service.ts` | Cumplido |
| Historial de recientes | `senderos.recientes.v1` (máx. 5) | `recientes.service.ts` | Cumplido |
| Sesión demo | `senderos.sesion.v1` | `auth.service.ts` | Cumplido |
| Planes guardados | `senderos.planes.v1` | `planear.ts` | Cumplido |
| Acceso defensivo a `localStorage` | `try/catch` y comprobación de plataforma | Servicios y páginas | Cumplido |
| Cuentas demo | Visitante y guía, contraseña `cumbre2026` | `datos/club.ts`, `docs/README.md` | Cumplido |
| Seguridad documentada | Aviso de autenticación solo cliente | `README.md`, `docs/NOTAS-VERSION.md` | Cumplido |

## Nivel 9 — Interfaz, accesibilidad y experiencia

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Diseño propio | Design system con variables CSS | `src/styles.css` | Cumplido |
| Responsive | Navbar móvil, rejillas fluidas | `navbar.css`, `styles.css` | Cumplido |
| Skip link | Enlace “Saltar al contenido principal” | `app.html` | Cumplido |
| Foco visible | Estilos `:focus-visible` | `src/styles.css` | Cumplido |
| `aria-label`, `aria-current`, `aria-pressed` | Navegación, tarjetas, botones | Plantillas | Cumplido |
| `aria-live` en estados | Carga, error, confirmaciones | Componentes de estado | Cumplido |
| Formularios accesibles | `label`, `aria-invalid`, `aria-describedby` | Plantillas de formularios | Cumplido |
| Imágenes con `alt` y fallback | `ImagenConFallback` | `imagen-con-fallback.ts` | Cumplido |
| Mapas SVG accesibles | `role="img"` y descripción | `mapa.html`, `mapa-3d.html` | Cumplido |
| Aviso de datos ficticios | Inicio, mapa y README | Plantillas y docs | Cumplido |

## Nivel 10 — Pruebas automatizadas

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| Vitest configurado | `@angular/build:unit-test` | `angular.json` | Cumplido |
| Tests de servicios | 8 archivos | `src/app/servicios/*.spec.ts` | Cumplido |
| Tests de guards | 4 archivos | `src/app/guards/*.spec.ts` | Cumplido |
| Tests de resolvers | 2 archivos | `src/app/resolvers/*.spec.ts` | Cumplido |
| Tests de rutas | Rutas, guards, lazy, `/ayuda`, `**` | `app.routes.spec.ts` | Cumplido |
| Tests de formularios | Contacto, login, planear | `*.spec.ts` | Cumplido |
| Tests de shell y footer | Render y enlaces | `app.spec.ts`, `footer.spec.ts` | Cumplido |
| Resultado real | 20 archivos, 64 tests | `docs/EVIDENCIAS.md` | Cumplido |
| Sin peticiones pendientes | `verify()` en tests HTTP | Tests de servicios | Cumplido |

## Nivel 11 — Documentación, build y despliegue

| Requisito | Implementación | Evidencia | Estado |
| --- | --- | --- | --- |
| README | Arranque, rutas, credenciales, estructura | `README.md` | Cumplido |
| Arquitectura | Capas, rutas, signals, formularios | `docs/ARQUITECTURA.md` | Cumplido |
| Bitácora | Fases, commits y problemas | `docs/BITACORA.md` | Cumplido |
| Evidencias | Tests, build, navegador y capturas | `docs/EVIDENCIAS.md`, `docs/evidencias/` | Cumplido |
| Notas de versión | Versiones y desviaciones | `docs/NOTAS-VERSION.md` | Cumplido |
| Matriz de requisitos | Este documento | `docs/MATRIZ-REQUISITOS.md` | Cumplido |
| Build de producción | `npm run build` correcto | `dist/senderos/browser` | Cumplido |
| Fallback SPA | `_redirects` y `vercel.json` | `public/_redirects`, `vercel.json` | Cumplido |
| Commits por fase | 4 commits | `git log` | Cumplido |

## Reglas de calidad transversales

| Regla | Comprobación | Estado |
| --- | --- | --- |
| Sin `any` | Búsqueda en `src/**/*.ts` | Cumplido |
| Sin resultados falsos | Datos y tests reales | Cumplido |
| Sin formularios sin validar | Tests de validación | Cumplido |
| Sin enlaces rotos | Navegación manual de todas las rutas | Cumplido |
| Sin `TODO`/`FIXME` sin documentar | Búsqueda en `src` y `public` | Cumplido |
| Sin mutación externa de signals | Servicios con métodos públicos | Cumplido |
| Sin peticiones pendientes en tests | `HttpTestingController.verify()` | Cumplido |

## Limitaciones declaradas

| Limitación | Nivel afectado | Documentación |
| --- | --- | --- |
| Sin backend real | 5, 8 | `docs/ARQUITECTURA.md` §11 |
| Autenticación solo cliente | 8 | `README.md`, `docs/NOTAS-VERSION.md` |
| Opiniones en memoria | 5, 8 | `docs/README.md` |
| Beta no persistida | 7 | `docs/NOTAS-VERSION.md` |
| Mapa 3D simulado | 9 | `docs/ARQUITECTURA.md` |
| Sin suite E2E automatizada | 10 | `docs/EVIDENCIAS.md` §7 |
