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
| Node.js | v24.15.0 | `^22.22.3`, `^24.15.0` o `^26` | Cumple |
| npm | 11.12.1 | npm | Cumple |

## Características de Angular 22 utilizadas

- Componentes **standalone** sin `NgModules`.
- **Zoneless** change detection.
- **Signals** (`signal`, `computed`, `effect` cuando aplica) y `asReadonly()`.
- Funciones `input()`, `input.required()`, `output()` y `model()`.
- Control de flujo en plantillas con `@if`, `@for`, `@switch`.
- **Signal Forms**: `form()`, `[formRoot]`, `[formField]`, validadores `required`, `email`, `minLength`, `maxLength`, `min`, `max` y `validate`.
- **`httpResource`** para el listado de refugios.
- **`RedirectCommand`** en el resolver de refugios.
- **`CanMatchFn`** para la beta del mapa 3D.
- **`CanDeactivateFn`** para cambios sin guardar.
- `provideRouter` con `withComponentInputBinding()` y `withInMemoryScrolling()`.
- `provideHttpClient(withFetch())`.
- Carga perezosa con `loadComponent` e `import()` dinámico.
- `@angular/build:unit-test` con Vitest y globals.

## Novedades de la versión 2.0

- Catálogo de 8 senderos con búsqueda, filtros por dificultad/región y orden, sincronizado con la URL.
- Detalle con cinco secciones hijas: resumen, fotos, mapa, opiniones y planificación.
- 6 refugios con detalle y relación con senderos.
- Opiniones de ejemplo y alta de opiniones en memoria.
- Favoritos, historial de recientes, sesión demo y planes en `localStorage`.
- Formularios de contacto, opinión y planificación con Signal Forms.
- Guard de cambios sin guardar con `window.confirm` testeable.
- Beta del mapa 3D protegida con `canMatch` y sesión.
- Página 404 y redirección `/ayuda` → `/guia`.
- Sistema de diseño propio, responsive y accesible.
- 20 archivos de test y 64 pruebas.
- Documentación completa y archivos de despliegue SPA.

## Compatibilidad y notas

- **Node.js**: se ha probado con `v24.15.0`. El rango declarado en `package.json` es `^22.22.3 || ^24.15.0 || ^26`.
- **Navegadores**: la aplicación usa APIs modernas (signals, `fetch`, `localStorage`). Se recomienda una versión reciente de Chrome, Edge, Firefox o Safari.
- **SSR**: no se usa. El proyecto es una SPA zoneless; no hay prerenderizado.
- **Backend**: no existe. Los JSON son estáticos y las mutaciones viven en memoria o en `localStorage`.
- **Unsplash**: las imágenes remotas pueden cambiar o no estar disponibles; cada imagen tiene un SVG local de respaldo.
- **Beta del mapa 3D**: el interruptor no se persiste; al recargar vuelve a estar desactivado. Es intencionado para demostrar `canMatch`.
- **Signal Forms**: se usa la API disponible en Angular 22.3.2. Si se actualiza Angular, revisar posibles cambios de API.
- **`httpResource`**: requiere red para cargar `datos/refugios.json`; la interfaz muestra error y reintento.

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
c7ec396 feat: construir componentes, paginas, rutas y pruebas de interfaz
61cd9d3 feat: anadir datos ficticios, modelos, servicios, guards y resolvers
b012f3e chore: configurar Angular 22, TypeScript y sistema de diseno
a50812d initial commit
```

## Verificación de la versión

```bash
npm test -- --watch=false   # 20 archivos, 64 tests
npm run build               # build correcto en dist/senderos/browser
```

Consulta [EVIDENCIAS.md](EVIDENCIAS.md) para los resultados completos.
