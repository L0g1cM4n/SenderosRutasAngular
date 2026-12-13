# Notas de versión

## Versión de la aplicación

**SENDEROS 2.0 — Club de Montaña Cumbre**  
Versión académica `2.0.0` · diciembre de 2026

## Stack y versiones reales

| Dependencia | Versión instalada | Requisito | Estado |
| --- | --- | --- | --- |
| `@angular/core` | 22.3.2 | Angular 22.x | Cumple |
| `@angular/cli` | 22.3.0 | Angular 22.x | Cumple |
| `@angular/build` | 22.3.0 | Angular 22.x | Cumple |
| `typescript` | 6.0.3 (`~6.0.2`) | `>=6.0 <6.1` | Cumple |
| `rxjs` | 7.8.2 | RxJS 7.8 | Cumple |
| `vitest` | 5.1.2 | Vitest (no Jest) | Cumple |
| `jsdom` | 31.0.1 | Entorno de test DOM | Cumple |
| Node.js | v24.15.0 (probado) | Sin campo `engines` en `package.json` | Cumple en el entorno probado |
| npm | 11.12.1 | npm | Cumple |

## Características de Angular 22 utilizadas

- Componentes **standalone** sin `NgModules`.
- **Zoneless** change detection.
- **Signals** (`signal`, `computed`, `effect` cuando aplica) y `asReadonly()`.
- Funciones `input()`, `input.required()`, `output()` y `model()`.
- Control de flujo en plantillas con `@if`, `@for`, `@switch`.
- **Signal Forms**: `form()`, `[formRoot]`, `[formField]`, validadores `required`, `email`, `minLength`, `maxLength`, `min`, `max` y `validate`.
- **`httpResource`** en el catálogo, en el listado de refugios y en las opiniones por sendero.
- **`RedirectCommand`** en el resolver de sendero (identificador inexistente → `/no-encontrado`) y en el de refugio (→ `/refugios`).
- **`CanMatchFn`** para la beta del mapa 3D.
- **`CanActivateFn`** para la sesión, los favoritos por cantidad y la zona de guías.
- **`CanDeactivateFn`** para cambios sin guardar en Planear y Contacto.
- **`@Service()`** en `MochilaService`.
- `provideRouter` con `withComponentInputBinding()` y `withInMemoryScrolling()`.
- `provideHttpClient(withFetch())`.
- Carga perezosa con `loadComponent` e `import()` dinámico.
- `@angular/build:unit-test` con Vitest y globals.

## Novedades de la versión 2.0

- Catálogo de 8 senderos con búsqueda, filtros por dificultad/región y orden, sincronizado con la URL.
- Detalle con cinco secciones hijas: resumen, fotos, mapa, opiniones y planificación.
- 6 refugios con detalle, pestañas hijas de resumen y servicios y relación con senderos.
- Opiniones de ejemplo y alta de opiniones en memoria, con validación entera.
- Favoritos, historial de recientes (máximo 3), sesión demo y planes en `localStorage`.
- Formularios de contacto, opinión y planificación con Signal Forms.
- Guard de cambios sin guardar con `window.confirm` testeable en Planear y Contacto.
- Favoritos controlados por cantidad: sin favoritos se vuelve al catálogo con aviso.
- Beta del mapa 3D protegida solo con `canMatch`; ya no exige sesión.
- Página 404, redirección `/ayuda` → `/guia`, `/inicio` → portada y páginas `/acerca` y `/regiones/:region`.
- Zona de guías en `/admin` con `loadChildren`, `Panel` y `sesionGuard`.
- Componente `InsigniaDistancia`, output `reservar` y contador de solicitudes en Inicio.
- Sistema de diseño propio, responsive y accesible.
- 34 archivos de test y 146 pruebas.
- Documentación completa y archivos de despliegue SPA.

## Compatibilidad y notas

- **Node.js**: se ha probado con `v24.15.0`. `package.json` **no declara** el campo `engines`; no existe un rango oficial de versiones en el repositorio.
- **Navegadores**: la aplicación usa APIs modernas (signals, `fetch`, `localStorage`). Se recomienda una versión reciente de Chrome, Edge, Firefox o Safari.
- **SSR**: no se usa. El proyecto es una SPA zoneless; no hay prerenderizado.
- **Backend**: no existe. Los JSON son estáticos y las mutaciones viven en memoria o en `localStorage`.
- **Unsplash**: las imágenes remotas pueden cambiar o no estar disponibles; cada imagen tiene un SVG local de respaldo.
- **Beta del mapa 3D**: el interruptor no se persiste; al recargar vuelve a estar desactivado. Es intencionado para demostrar `canMatch`. La ruta **no exige sesión**: solo la beta activa.
- **Favoritos**: `/favoritos` depende de que haya al menos un favorito guardado; si no, redirige al catálogo con un aviso.
- **Signal Forms**: se usa la API disponible en Angular 22.3.2. Si se actualiza Angular, revisar posibles cambios de API.
- **`httpResource`**: se usa para cargar `datos/senderos.json`, `datos/refugios.json` y las opiniones por sendero; la interfaz muestra error y reintento.

## Desviaciones y decisiones documentadas

| Decisión | Motivo |
| --- | --- |
| Nombres de archivo de servicios, guards y resolvers con sufijo (`.service.ts`, `.guard.ts`, `.resolver.ts`) | Claridad y requisito del enunciado; el shell raíz usa el nombre `app.ts` generado por el CLI. |
| Datos y coordenadas ficticias | Evitar implicaciones sobre rutas reales y permitir mapas propios. |
| Mapa SVG en lugar de una librería 3D real | Sin dependencias ni claves de API; la vista beta es una simulación etiquetada. |
| Autenticación de cliente | No hay backend; se documenta explícitamente como insegura y solo demo. |
| Opiniones en memoria | No hay API de escritura; se pierden al recargar. |
| `public/_redirects` y `vercel.json` | Facilitar el despliegue estático de una SPA. |

## Historial de commits

```text
583980f docs: completar documentacion, evidencias y despliegue SPA
c7ec396 feat: construir componentes, paginas, rutas y pruebas de interfaz
61cd9d3 feat: anadir datos ficticios, modelos, servicios, guards y resolvers
b012f3e chore: configurar Angular 22, TypeScript y sistema de diseno
a50812d initial commit
```

> **Estado del árbol:** existen esos cinco commits originales. Las correcciones de las fases 0–8 están aplicadas en el árbol de trabajo, pero **no se han registrado como commits**. No se presentan como si ya estuvieran confirmadas.

## Verificación de la versión

```bash
npm test -- --watch=false   # 34 archivos, 146 tests
npm run build               # build correcto en dist/senderos/browser
```

Resultados reales de la Fase 8 (`docs/EVIDENCIAS.md` §9):

- **34 archivos de prueba, 146 pruebas**, todas correctas.
- Build de producción correcto: **322,49 kB brutos / 86,09 kB de transferencia** en el `Initial total`.
- **32 chunks perezosos**; el mayor es `chunk-B9h2MtXv.js` (55,92 kB brutos / 14,17 kB de transferencia).

## Pendientes de la Fase 8

- **`docs/evidencias/pruebas.png`**: la captura de pantalla del terminal sigue pendiente. La salida textual real está en `docs/evidencias/pruebas.txt` y el procedimiento manual en `docs/EVIDENCIAS.md` §9.8.
- **URL publicada**: no existe despliegue ni URL verificable. Solo hay configuración (`vercel.json` y `public/_redirects`). Ver `docs/EVIDENCIAS.md` §9.7.

Consulta [EVIDENCIAS.md](EVIDENCIAS.md) para los resultados completos.
