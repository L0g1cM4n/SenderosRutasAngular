# Bitácora de desarrollo

Registro cronológico de la construcción de **SENDEROS 2.0 — Club de Montaña Cumbre**. Todas las fechas corresponden a diciembre de 2026.

## Resumen de fases

| Fase | Objetivo | Estado | Commit |
| --- | --- | --- | --- |
| 0 | Diagnóstico del entorno y scaffolding | Completada | `a50812d` |
| 1 | Configuración, TypeScript y design system | Completada | `b012f3e` |
| 2 | Datos, modelos, servicios, guards y resolvers | Completada | `61cd9d3` |
| 3 | Componentes, páginas, rutas y pruebas de interfaz | Completada | `c7ec396` |
| 4 | Documentación, evidencias y despliegue | Completada | (ver cierre) |

## Fase 0 — Diagnóstico y scaffolding

**Comprobaciones iniciales**

- Node.js `v24.15.0`, npm `11.12.1`, Angular CLI `22.3.0`, Git `2.52.0`, TypeScript `6.0.3`.
- Directorio de trabajo vacío salvo el propio proyecto.
- Se decidió crear el proyecto **en el directorio actual** para no anidar carpetas.

**Comando de generación**

```bash
npx @angular/cli@22.3.0 new senderos --directory . --style=css --routing --ssr=false \
  --zoneless --test-runner=vitest --ai-config=none --package-manager=npm --defaults
```

**Resultado**

- Proyecto standalone, zoneless, con Vitest.
- Repositorio Git inicializado por el CLI con el commit `a50812d`.
- Dependencias instaladas: Angular 22.3.2, TypeScript 6.0.3, Vitest 5.1.2, RxJS 7.8.2.

## Fase 1 — Configuración y sistema de diseño

- Se fijó TypeScript en `~6.0.2` y se revisaron `tsconfig.json`, `tsconfig.app.json` y `tsconfig.spec.json` para activar comprobaciones estrictas.
- Se definió el design system en `src/styles.css`: variables de color de montaña, tipografías, botones, chips, alertas, formularios, utilidades y foco visible.
- Se ajustó `index.html` con idioma `es`, metadatos y título base.
- Se mantuvo la detección de cambios zoneless.

**Commit:** `b012f3e chore: configurar Angular 22, TypeScript y sistema de diseno`

## Fase 2 — Datos, modelos, servicios, guards y resolvers

**Datos**

- `public/datos/senderos.json`: 8 rutas ficticias (`canon-viento`, `bosque-susurros`, `cresta-halcones`, `lago-espejos`, `tejos-milenarios`, `mirador-buitres`, `circo-glaciares`, `valle-helechos`).
- `public/datos/refugios.json`: 6 refugios con `senderoId` válido.
- `public/datos/opiniones.json`: 18 opiniones repartidas entre los senderos.
- Validación con Node de campos obligatorios, ids únicos, referencias entre refugios y senderos y coherencia de tipos.
- SVG locales de respaldo en `public/imagenes/`.

**Modelos y constantes**

- `src/app/modelos/`: `sendero.ts`, `refugio.ts`, `opinion.ts`, `usuario.ts`.
- `src/app/datos/club.ts`: nombre del club, eslóganes, cuentas demo y datos de contacto ficticios.

**Servicios**

- `CatalogoService`: carga perezosa con `httpResource`, filtros, orden, búsqueda y `obtenerPorId$`.
- `RefugiosService`: `httpResource` para el listado, señales de carga/error y consulta por id.
- `OpinionesService`: carga, filtro por sendero, media y alta en memoria.
- `FavoritosService`, `RecientesService`, `AuthService`: estado con signals y persistencia en `localStorage` protegida con `try/catch`.
- `MochilaService`: lista de equipamiento y contador de pendientes.
- `ConfigService`: interruptor de la beta en memoria.

**Guards y resolvers**

- `sesionGuard` y `favoritosGuard` con `returnUrl` seguro.
- `betaGuard` como `CanMatchFn`.
- `cambiosGuard` como `CanDeactivateFn<ConCambios>` con `window.confirm`.
- `senderoResolver` y `refugioResolver`; este último devuelve un `RedirectCommand` a `/refugios` si el id no existe.

**Commit:** `61cd9d3 feat: anadir datos ficticios, modelos, servicios, guards y resolvers`

## Fase 3 — Componentes, páginas, rutas y pruebas

**Componentes reutilizables**

`imagen-con-fallback`, `indicador-carga`, `mensaje-error`, `estado-vacio`, `buscador`, `filtros`, `tarjeta-sendero`, `tarjeta-refugio`, `navbar` y `footer`.

**Páginas**

`inicio`, `senderos`, `detalle-sendero` con sus cinco secciones (`resumen`, `fotos`, `mapa`, `opiniones`, `planear`), `favoritos`, `refugios`, `detalle-refugio`, `guia-seguridad`, `contacto`, `login`, `mapa-3d` y `no-encontrada`.

**Rutas**

- Todas las páginas se cargan con `loadComponent` e `import()` dinámico.
- `/ayuda` redirige a `/guia` con `pathMatch: 'full'`.
- La ruta comodín `**` queda en última posición.
- `withComponentInputBinding()` enlaza `id`, `sendero` y `refugio`.
- `/favoritos` usa `favoritosGuard`; `/mapa-3d` usa solo `betaGuard` (`canMatch`), sin exigir sesión. `/admin` usa `sesionGuard`.

**Formularios**

- Signal Forms con `form()`, `[formRoot]`, `[formField]`, `required`, `email`, `minLength`, `maxLength`, `min`, `max` y `validate`.
- Contacto, opiniones y planificación.
- Limpieza con `formulario().reset(...)` tras el envío para evitar errores residuales.
- `Planear` implementa `ConCambios`.

**Pruebas**

- 34 archivos de test, 146 tests.
- Servicios, guards, resolvers, rutas, shell, footer y formularios.
- `HttpTestingController` en los servicios HTTP, verificando que no quedan peticiones pendientes.

**Problemas encontrados y solución**

| Problema | Solución |
| --- | --- |
| Imports relativos incorrectos en componentes hijos del detalle | Corregir a `../../../`. |
| Tipado del resolver al devolver `null` o `RedirectCommand` | Anotar explícitamente el tipo de retorno del observable. |
| `NG8022` por `min`/`max` nativos en campos con `[formField]` | Quitar los atributos nativos y dejar la validación al schema. |
| Firma de `CanMatchFn` con tres argumentos | Pasar el tercer argumento simulado en el test. |
| `CanDeactivateFn` no acepta `undefined` en el test | Cast explícito a `ConCambios`. |
| Test de rutas perezosas fallaba con la redirección `/ayuda` | Excluir rutas con `redirectTo` de la comprobación de `loadComponent`. |
| Formularios mostraban errores tras un envío correcto | Resetear el formulario con `reset(valorInicial)`. |
| El diálogo nativo bloquea `browser.evaluate` | Gestionarlo con `browser.dialog({ action: 'accept' })` o `'dismiss'`. |

**Commit:** `c7ec396 feat: construir componentes, paginas, rutas y pruebas de interfaz`

## Fase 4 — Documentación, evidencias y despliegue

- README principal reescrito con arranque, rutas, credenciales, estructura y despliegue.
- Documentación en `docs/`: README, ARQUITECTURA, BITACORA, EVIDENCIAS, NOTAS-VERSION y MATRIZ-REQUISITOS.
- Capturas reales en `docs/evidencias/` (inicio, catálogo y 404).
- `public/_redirects` para Netlify y `vercel.json` para Vercel.
- Verificación manual en navegador de rutas, login, favoritos, beta, formularios y guard de cambios.
- En la ejecución original de esta fase se registró la suite de entonces. Las cifras vigentes están en la sección «Fases de corrección 0–8».

**Commit:** `583980f docs: completar documentacion, evidencias y despliegue SPA`

## Fases de corrección 0–8 (posteriores a la auditoría)

Estas fases corrigen los hallazgos de la auditoría del 3 de diciembre. **No se registraron fechas por fase ni commits nuevos**: los cambios están en el árbol de trabajo. La única fecha documentada es la de la Fase 8 (2026-12-09), en `docs/EVIDENCIAS.md` §9.

| Fase | Avance real |
| --- | --- |
| 0 | Corrección de errores visibles: `RedirectCommand` en los resolvers de sendero y refugio, reintento del catálogo y distinción entre fallo de red e identificador inexistente. |
| 1 | Rutas y páginas ausentes: `/inicio`, `/acerca`, `/regiones/:region`, `/admin` con `loadChildren`, resumen por defecto y pestañas hijas del refugio. |
| 2 | Guards según la guía: favoritos por cantidad con aviso, mapa 3D solo con beta, `canDeactivate` en Contacto y comparación `canMatch`/`canActivate` en `docs/ARQUITECTURA.md`. |
| 3 | Componentes y modelos: signal `titulo`, contadores reales, unión `Estrellas`, `foto?`, `@switch` con `@default never`, `InsigniaDistancia`, output `reservar` y `@Service()`. |
| 4 | Datos y HTTP: catálogo y opiniones con `httpResource`, `defaultValue` y `hasValue()` en refugios, y pruebas de éxito y error 500. |
| 5 | Validaciones y navegación: enteros en participantes y puntuación, fecha local, enlaces relativos y botón «Volver a la lista». |
| 6 | Estado y persistencia: recientes limitados a 3 sin repetir, favoritos y sesión protegidos con `try/catch`. |
| 7 | Pruebas que faltan: menú, tarjeta de refugio con `setInput`, insignia, opinión, `?orden=distancia`, `/fotos`, beta navegando y rutas con `RouterTestingHarness`. |
| 8 | Evidencias: TS2322/TS2741, archivo erróneo, build con 32 chunks, comparación antes/después y salida textual de 34 archivos / 146 pruebas. Queda pendiente `pruebas.png` y no hay URL publicada. |

## Estado final

- Aplicación funcional, probada y documentada.
- Sin `any`, sin `TODO`/`FIXME` en `src` ni en `public`.
- Build de producción en `dist/senderos/browser`.
- Repositorio con cinco commits originales (`a50812d`, `b012f3e`, `61cd9d3`, `c7ec396`, `583980f`). Las correcciones de las fases 0–8 están aplicadas pero **no se han confirmado como commits**.
