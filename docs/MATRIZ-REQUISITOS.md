# Matriz de requisitos

Trazabilidad de los **99 requisitos** de la auditoría de Senderos 2.0 con su estado original (3 de diciembre de 2026) y el estado comprobado tras las fases 0–8 (10 de diciembre de 2026).

## Alcance y fuentes

- **Línea base:** [`AUDITORIA-SENDEROS.md`](../AUDITORIA-SENDEROS.md). Sus 99 requisitos y sus estados del 3 de diciembre se conservan como referencia histórica. La auditoría **no se modifica**.
- **Evidencia actual:** [`docs/EVIDENCIAS.md`](EVIDENCIAS.md), sección 9 (Fase 8). Es la fuente vigente de cifras de pruebas, build y navegador.
- **Código y pruebas:** rutas, guards, resolvers, servicios, componentes y archivos `*.spec.ts` del repositorio.
- La auditoría agrupa los requisitos en **N01–N11 + Reto final**. Esta matriz conserva esa agrupación y utiliza un identificador estable por fila (`N01-01`, `RF-01`, etc.) para poder citarla sin alterar las descripciones originales.

> La auditoría del 3 de diciembre es un documento histórico. Los estados de la columna «Auditoría» no se cambian. La columna «Estado actual» refleja lo comprobado después de las fases 0–8.

## Leyenda de estados

| Estado | Significado |
| --- | --- |
| **Cumplido** | El requisito existe y tiene evidencia verificable en el repositorio. |
| **Parcial** | El requisito está implementado en parte; falta un elemento concreto que se indica en «Observaciones». |
| **Pendiente** | El requisito no está implementado. |
| **No verificable** | No hay evidencia suficiente en el repositorio para afirmar que se cumple. |

**Tipos de evidencia**

| Tipo | Uso |
| --- | --- |
| `Test` | Prueba automatizada concreta (archivo y nombre de la prueba). |
| `Build` | Salida de `ng build`, chunk o cifra de tamaño. |
| `Código/datos` | Archivo de código, JSON o documento que implementa el requisito. |
| `Navegador` | Captura o comprobación manual existente. |
| `Histórico` | Solo consta en la auditoría del 3 de diciembre; no se ha revalidado después. |

> Una prueba automatizada **no** equivale a una verificación manual en navegador. Las filas respaldadas solo por tests se etiquetan como `Test`; las que dependen de capturas se etiquetan como `Navegador`; las que solo constan en la auditoría se etiquetan como `Histórico`.

## Resumen por nivel

| Nivel | Requisitos | Cumplido (auditoría) | Parcial (auditoría) | Pendiente (auditoría) | No verificable (auditoría) | Cumplido (actual) | Parcial (actual) | Pendiente (actual) | No verificable (actual) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| N01 Proyecto | 6 | 3 | 1 | 2 | 0 | 5 | 1 | 0 | 0 |
| N02 Modelos | 8 | 3 | 3 | 2 | 0 | 8 | 0 | 0 | 0 |
| N03 Componentes | 10 | 4 | 1 | 5 | 0 | 10 | 0 | 0 | 0 |
| N04 Servicios | 7 | 5 | 1 | 1 | 0 | 7 | 0 | 0 | 0 |
| N05 Rutas | 9 | 6 | 0 | 3 | 0 | 9 | 0 | 0 | 0 |
| N06 Parámetros | 6 | 3 | 0 | 3 | 0 | 6 | 0 | 0 | 0 |
| N07 Hijas y diferida | 9 | 4 | 2 | 3 | 0 | 9 | 0 | 0 | 0 |
| N08 Guards | 7 | 3 | 4 | 0 | 0 | 7 | 0 | 0 | 0 |
| N09 HTTP y resolvers | 10 | 4 | 4 | 2 | 0 | 10 | 0 | 0 | 0 |
| N10 Formularios | 9 | 6 | 3 | 0 | 0 | 9 | 0 | 0 | 0 |
| N11 Pruebas y build | 10 | 6 | 1 | 2 | 1 | 9 | 0 | 0 | 1 |
| Reto final 2.0 | 8 | 1 | 5 | 1 | 1 | 7 | 0 | 0 | 1 |
| **Total** | **99** | **48** | **25** | **24** | **2** | **96** | **1** | **0** | **2** |

## N01 — Proyecto

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N01-01 | Proyecto Angular 22 standalone que instala y arranca | Cumplido | Cumplido | `package.json` (Angular 22.3.2); build correcto en `docs/EVIDENCIAS.md` §9.3 | Código/datos | Instalación y arranque verificados en la auditoría y en el build de la Fase 8. |
| N01-02 | Signal `titulo` en App y encabezado | Pendiente | Cumplido | `src/app/app.ts` (`titulo = signal('Senderos')`), `src/app/app.html` | Código/datos | — |
| N01-03 | Prueba del título | Pendiente | Cumplido | `src/app/app.spec.ts`: «expone el signal titulo en la cabecera sin cambiar la marca Cumbre» | Test | — |
| N01-04 | Pie con signals del club y año | Cumplido | Cumplido | `src/app/componentes/footer/footer.ts`, `src/app/datos/club.ts` | Código/datos | — |
| N01-05 | Pie con estilo y prueba; 3 o más en verde | Cumplido | Cumplido | `src/app/componentes/footer/footer.spec.ts` (2 pruebas); conjunto de 146 pruebas en verde | Test | — |
| N01-06 | Capturas de navegador y pruebas | Parcial | Parcial | `docs/evidencias/inicio.jpeg`, `catalogo.jpeg`, `404.jpeg`, `archivo-erroneo.png`; `docs/evidencias/pruebas.txt` | Navegador | Existen capturas de navegador y la salida textual de pruebas, pero **falta `docs/evidencias/pruebas.png`**. Procedimiento manual en `docs/EVIDENCIAS.md` §9.8. No se enlaza como si existiera. |

## N02 — Modelos

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N02-01 | Sendero con `readonly`, unión y opcional | Parcial | Cumplido | `src/app/modelos/sendero.ts`: `readonly id`, `Dificultad` como unión, `foto?: string` | Código/datos | — |
| N02-02 | Datos de senderos tipados | Cumplido | Cumplido | `public/datos/senderos.json`, `src/app/modelos/sendero.ts` | Código/datos | — |
| N02-03 | Cabecera cuenta senderos | Parcial | Cumplido | `src/app/paginas/inicio/inicio.html`: `{{ catalogo.total() }}` | Código/datos | El total se calcula desde el catálogo real. |
| N02-04 | Opinion con estrellas 1 a 5 | Parcial | Cumplido | `src/app/modelos/opinion.ts`: `type Estrellas = 1 \| 2 \| 3 \| 4 \| 5` | Código/datos | — |
| N02-05 | Refugio y unión Servicio | Cumplido | Cumplido | `src/app/modelos/refugio.ts` | Código/datos | — |
| N02-06 | Refugios ligados a senderos | Cumplido | Cumplido | `public/datos/refugios.json` (6 refugios con `senderoId` válido) | Código/datos | — |
| N02-07 | Cabecera cuenta refugios | Pendiente | Cumplido | `src/app/paginas/inicio/inicio.html`: `{{ refugios.refugios().length }}`; prueba `inicio.spec.ts` «muestra los totales reales…» | Test | — |
| N02-08 | Documentar TS2322 y TS2741 | Pendiente | Cumplido | `docs/EVIDENCIAS.md` §9.5; `docs/evidencias/tipos-ts2322-ts2741.txt` | Código/datos | Se reprodujeron, capturaron y corrigieron ambos errores. |

## N03 — Componentes

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N03-01 | Tarjeta de sendero con input y output | Cumplido | Cumplido | `src/app/componentes/tarjeta-sendero/tarjeta-sendero.ts` | Código/datos | — |
| N03-02 | `@switch` con `@default never` | Pendiente | Cumplido | `src/app/componentes/tarjeta-sendero/tarjeta-sendero.html`; prueba `tarjeta-sendero.spec.ts` «muestra la etiqueta de cada dificultad con un @switch exhaustivo» | Test | — |
| N03-03 | `@for` con `track` y estado vacío | Cumplido | Cumplido | `src/app/paginas/senderos/senderos.html`, `src/app/paginas/inicio/inicio.html` | Código/datos | — |
| N03-04 | `InsigniaDistancia` con prueba | Pendiente | Cumplido | `src/app/componentes/insignia-distancia/insignia-distancia.ts`, `insignia-distancia.spec.ts` | Test | — |
| N03-05 | `TarjetaRefugio` con `input.required` | Cumplido | Cumplido | `src/app/componentes/tarjeta-refugio/tarjeta-refugio.ts` | Código/datos | — |
| N03-06 | output `reservar` y botón | Pendiente | Cumplido | `tarjeta-refugio.ts` (`reservar = output<string>()`), `tarjeta-refugio.html` (botón «Reservar») | Código/datos | — |
| N03-07 | Inicio cuenta reservas | Pendiente | Cumplido | `src/app/paginas/inicio/inicio.ts` (`reservas`), prueba `inicio.spec.ts` «incrementa el contador de solicitudes de reserva al pulsar Reservar» | Test | — |
| N03-08 | Agua, servicios y «Sin servicios» | Parcial | Cumplido | `src/app/componentes/tarjeta-refugio/tarjeta-refugio.html`: `@empty` con «Sin servicios» y chip de agua | Código/datos | — |
| N03-09 | Inicio muestra refugios | Cumplido | Cumplido | `src/app/paginas/inicio/inicio.html` | Código/datos | — |
| N03-10 | Prueba de tarjeta con `setInput` | Pendiente | Cumplido | `src/app/componentes/tarjeta-refugio/tarjeta-refugio.spec.ts` (usa `fixture.componentRef.setInput`) | Test | — |

## N04 — Servicios

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N04-01 | Favoritos con estado privado y computed | Cumplido | Cumplido | `src/app/servicios/favoritos.service.ts` | Código/datos | — |
| N04-02 | Servicio de catálogo | Cumplido | Cumplido | `src/app/servicios/catalogo.service.ts` | Código/datos | — |
| N04-03 | Recientes: 3 sin repetir | Parcial | Cumplido | `src/app/servicios/recientes.service.ts` (`MAXIMO = 3`); `recientes.service.spec.ts` «conserva como máximo tres rutas recientes sin repetir» | Test | — |
| N04-04 | Mochila: estado, computed y métodos | Cumplido | Cumplido | `src/app/servicios/mochila.service.ts` | Código/datos | — |
| N04-05 | Mochila con `@Service()` | Pendiente | Cumplido | `mochila.service.ts` (`@Service()`); `mochila.service.spec.ts` «se provee con @Service() como instancia única en la raíz» | Test | — |
| N04-06 | «Te faltan N», Agua y Linterna | Cumplido | Cumplido | `src/app/paginas/inicio/inicio.html` | Código/datos | — |
| N04-07 | Dos pruebas de mochila | Cumplido | Cumplido | `src/app/servicios/mochila.service.spec.ts` | Test | — |

## N05 — Rutas

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N05-01 | Rutas con título y menú activo | Cumplido | Cumplido | `src/app/app.routes.ts` (`title`), `src/app/componentes/navbar/navbar.html` (`routerLinkActive`) | Código/datos | — |
| N05-02 | Comodín 404 al final | Cumplido | Cumplido | `src/app/app.routes.ts` (`path: '**'` última) | Código/datos | — |
| N05-03 | `/inicio` redirige a la portada | Pendiente | Cumplido | `src/app/app.routes.ts` (`inicio` → `redirectTo: ''`, `pathMatch: 'full'`); prueba `app.routes.spec.ts` | Test | — |
| N05-04 | Página `/acerca` | Pendiente | Cumplido | `src/app/paginas/acerca/`, ruta `acerca` en `app.routes.ts` | Código/datos | — |
| N05-05 | Guía con 3 consejos | Cumplido | Cumplido | `src/app/paginas/guia-seguridad/` | Código/datos | — |
| N05-06 | `/ayuda` redirige a guía | Cumplido | Cumplido | `src/app/app.routes.ts` (`ayuda` → `guia`, `pathMatch: 'full'`) | Código/datos | — |
| N05-07 | Enlace a guía en el menú | Cumplido | Cumplido | `src/app/componentes/navbar/navbar.html` | Código/datos | — |
| N05-08 | 404 con URL y enlace a guía | Cumplido | Cumplido | `src/app/paginas/no-encontrada/no-encontrada.html` | Código/datos | — |
| N05-09 | Prueba del menú | Pendiente | Cumplido | `src/app/componentes/navbar/navbar.spec.ts` («muestra los enlaces principales del menú, incluido /acerca») | Test | — |

## N06 — Parámetros

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N06-01 | `senderos/:id` con input binding | Cumplido | Cumplido | `src/app/app.routes.ts`, `src/app/app.config.ts` (`withComponentInputBinding()`) | Código/datos | — |
| N06-02 | Filtro `?dificultad` | Cumplido | Cumplido | `src/app/paginas/senderos/senderos.ts`, `src/app/servicios/catalogo.service.ts` | Código/datos | — |
| N06-03 | `regiones/:region` | Pendiente | Cumplido | `src/app/app.routes.ts`, `src/app/paginas/por-region/por-region.ts`; `por-region.spec.ts` | Test | — |
| N06-04 | Orden en URL conservando filtro | Cumplido | Cumplido | `senderos.ts`; `senderos.spec.ts` «al cambiar el orden conserva el filtro de dificultad en la URL» | Test | — |
| N06-05 | «Volver a la lista» con `router.navigate` | Pendiente | Cumplido | `src/app/paginas/detalle-sendero/detalle-sendero.ts` (`volver()`), `detalle-sendero.html`; `detalle-sendero.spec.ts` | Test | — |
| N06-06 | Prueba de `?orden=distancia` | Pendiente | Cumplido | `src/app/paginas/senderos/senderos.spec.ts` «lee ?orden=distancia y ordena las tarjetas por distancia ascendente» | Test | — |

## N07 — Hijas y carga diferida

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N07-01 | Pestañas hijas y resumen por defecto | Parcial | Cumplido | `src/app/app.routes.ts` (`children` con `redirectTo: 'resumen'`); `app.routes.spec.ts` | Test | — |
| N07-02 | Opiniones diferida | Cumplido | Cumplido | `app.routes.ts` (`loadComponent` de opiniones); `docs/EVIDENCIAS.md` §9.3 (chunk `opiniones`) | Build | — |
| N07-03 | Admin con `loadChildren` y Panel | Pendiente | Cumplido | `src/app/app.routes.ts` (`admin` con `loadChildren`), `src/app/admin/admin.routes.ts`, `src/app/admin/panel/` | Código/datos | — |
| N07-04 | Mapa diferida | Cumplido | Cumplido | `app.routes.ts`; `docs/EVIDENCIAS.md` §9.3 (chunk `mapa`) | Build | — |
| N07-05 | Fotos diferida con export default | Cumplido | Cumplido | `app.routes.ts` (`import('./paginas/detalle-sendero/fotos/fotos')`); `docs/EVIDENCIAS.md` §9.3 (chunk `fotos`) | Build | — |
| N07-06 | Galería con texto alternativo | Cumplido | Cumplido | `src/app/paginas/detalle-sendero/fotos/fotos.html` | Código/datos | — |
| N07-07 | Enlaces relativos | Parcial | Cumplido | `src/app/paginas/detalle-sendero/detalle-sendero.html` (`routerLink="resumen"`, etc.); `detalle-sendero.spec.ts` | Test | — |
| N07-08 | Comparar fotos con opiniones | Pendiente | Cumplido | `docs/EVIDENCIAS.md` §9.3: `fotos` 4,27 kB / 1,57 kB y `opiniones` 10,32 kB / 3,47 kB | Build | La comparación está documentada con los tamaños reales del build. |
| N07-09 | Prueba de `/fotos` | Pendiente | Cumplido | `src/app/paginas/detalle-sendero/detalle-sendero.spec.ts` («mantiene las navegaciones…», navega a `/fotos`) | Test | — |

## N08 — Guards

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N08-01 | `sesionGuard` con `UrlTree` | Cumplido | Cumplido | `src/app/guards/sesion.guard.ts`, `sesion.guard.spec.ts` | Código/datos | — |
| N08-02 | Login regresa al destino | Cumplido | Cumplido | `src/app/paginas/login/login.ts` (`destinoSeguro()`); `login.spec.ts` | Test | Solo acepta rutas internas que empiezan por `/` y no por `//`. |
| N08-03 | Favoritos solo con alguno, con aviso | Parcial | Cumplido | `src/app/guards/favoritos.guard.ts` (comprueba `favoritos.total() > 0`); `favoritos.guard.spec.ts` | Test | — |
| N08-04 | Config beta y `betaGuard` `canMatch` | Cumplido | Cumplido | `src/app/servicios/config.service.ts`, `src/app/guards/beta.guard.ts` | Código/datos | — |
| N08-05 | Sin beta 404; con beta, página | Parcial | Cumplido | `beta.guard.spec.ts` «sin beta, /mapa-3d termina en la página 404» y «con beta, /mapa-3d muestra el mapa sin exigir sesión» | Test | — |
| N08-06 | Dos pruebas navegando | Parcial | Cumplido | `favoritos.guard.spec.ts` («navega de verdad…») y `beta.guard.spec.ts` (RouterTestingHarness) | Test | — |
| N08-07 | Explicar `canMatch` frente a `canActivate` | Parcial | Cumplido | `docs/ARQUITECTURA.md` §8 (comparación técnica y uso en el proyecto) | Código/datos | La explicación se añadió en esta fase; por eso el requisito pasa a Cumplido. |

## N09 — HTTP y resolvers

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N09-01 | Catálogo con `httpResource` | Parcial | Cumplido | `src/app/servicios/catalogo.service.ts` (`httpResource` perezoso); `catalogo.service.spec.ts` | Código/datos | — |
| N09-02 | Cargando, error y datos | Cumplido | Cumplido | `src/app/servicios/refugios.service.ts` (`isLoading`, `error`, `hasValue`); `refugios.ts` | Código/datos | — |
| N09-03 | Resolver entrega el sendero | Cumplido | Cumplido | `src/app/resolvers/sendero.resolver.ts`; `sendero.resolver.spec.ts` | Test | — |
| N09-04 | ID inexistente redirige | Pendiente | Cumplido | `sendero.resolver.ts` (`RedirectCommand` a `/no-encontrado`); `sendero.resolver.spec.ts` «redirige a no encontrado…» | Test | — |
| N09-05 | Opiniones HTTP según sendero | Parcial | Cumplido | `src/app/servicios/opiniones.service.ts` (`httpResource` con `params: { senderoId }`); `opiniones.spec.ts` | Código/datos | — |
| N09-06 | `refugios.json` | Cumplido | Cumplido | `public/datos/refugios.json` | Código/datos | — |
| N09-07 | `defaultValue` y `hasValue()` | Parcial | Cumplido | `refugios.service.ts` (`defaultValue: []`, `hasValue()`); `refugios.service.spec.ts` «expone una lista vacía segura…» | Test | — |
| N09-08 | Refugios en Resumen con estados | Cumplido | Cumplido | `src/app/paginas/detalle-refugio/`, `src/app/paginas/detalle-sendero/resumen/` | Código/datos | — |
| N09-09 | Pruebas de éxito y error 500 | Parcial | Cumplido | `refugios.service.spec.ts` («muestra error…», «permite recargar…»); `opiniones.spec.ts` («muestra el error 500…») | Test | — |
| N09-10 | Probar nombre de archivo erróneo | Pendiente | Cumplido | `docs/EVIDENCIAS.md` §9.6; `docs/evidencias/archivo-erroneo.png` | Navegador | Prueba real sobre una copia del build con `refugios-inexistente.json`. |

## N10 — Formularios

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N10-01 | Planear con validaciones | Parcial | Cumplido | `planear.ts` (`Number.isInteger`, validador de fecha local); `planear.spec.ts` | Test | — |
| N10-02 | `canDeactivate` en Planear | Cumplido | Cumplido | `app.routes.ts`, `cambios.guard.ts`; `cambios.guard.spec.ts` | Test | — |
| N10-03 | Formulario de opinión con prueba | Parcial | Cumplido | `opiniones.ts` (valida entero); `opiniones.spec.ts` («rechaza una puntuación decimal…») | Test | — |
| N10-04 | Contacto con modelo y `form()` | Cumplido | Cumplido | `src/app/paginas/contacto/contacto.ts` | Código/datos | — |
| N10-05 | Obligatorios, correo, 20 a 500 | Cumplido | Cumplido | `contacto.ts` (`required`, `email`, `minLength(20)`, `maxLength(500)`) | Código/datos | — |
| N10-06 | Errores y mensaje de éxito | Cumplido | Cumplido | `contacto.html`; `contacto.spec.ts` | Test | — |
| N10-07 | Guard genérico en Planear y Contacto | Parcial | Cumplido | `app.routes.ts` (`canDeactivate: [cambiosGuard]` en `planear` y `contacto`); `app.routes.spec.ts` | Test | — |
| N10-08 | Prueba de formulario inválido | Cumplido | Cumplido | `contacto.spec.ts` «muestra errores de validación al enviar el formulario vacío» | Test | — |
| N10-09 | Prueba del guard con spy | Cumplido | Cumplido | `src/app/guards/cambios.guard.spec.ts` | Test | — |

## N11 — Pruebas y build

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| N11-01 | Pruebas en verde | Cumplido | Cumplido | `docs/EVIDENCIAS.md` §9.2: 34 archivos, 146 pruebas | Test | — |
| N11-02 | Pruebas de rutas navegando | Pendiente | Cumplido | `app.routes.spec.ts`; `detalle-sendero.spec.ts` (RouterTestingHarness) | Test | — |
| N11-03 | Planear diferida | Cumplido | Cumplido | `app.routes.ts`; `docs/EVIDENCIAS.md` §9.3 (chunk `planear`) | Build | — |
| N11-04 | Pruebas de beta y contacto | Cumplido | Cumplido | `beta.guard.spec.ts`, `contacto.spec.ts` | Test | — |
| N11-05 | Initial total, lazy chunks y el mayor | Parcial | Cumplido | `docs/EVIDENCIAS.md` §9.3 y §9.4: 322,49 kB / 86,09 kB; 32 chunks; mayor `chunk-B9h2MtXv.js` | Build | — |
| N11-06 | Comparación antes y después | Pendiente | Cumplido | `docs/EVIDENCIAS.md` §9.4 (tabla antes/después) | Build | — |
| N11-07 | Respaldo SPA y enlace directo | Cumplido | Cumplido | `public/_redirects`, `vercel.json`; `docs/EVIDENCIAS.md` §9.6 (`GET /refugios` → 200) | Código/datos | — |
| N11-08 | 404 propia | Cumplido | Cumplido | `src/app/paginas/no-encontrada/`, ruta `**` en `app.routes.ts` | Código/datos | — |
| N11-09 | Notas de versión | Cumplido | Cumplido | `docs/NOTAS-VERSION.md` corregido en esta fase | Código/datos | La auditoría la marcaba Cumplido «con un dato falso»; el dato de Node y las cifras ya están corregidos. |
| N11-10 | Publicación en internet | No verificable | No verificable | `docs/EVIDENCIAS.md` §9.7 | Histórico | Existen `vercel.json` y `public/_redirects`, pero **no hay URL publicada ni despliegue verificado**. No se inventa ninguna URL. |

## Reto final 2.0

| ID | Requisito | Auditoría 3-dic | Estado actual | Evidencia | Tipo | Observaciones |
| --- | --- | --- | --- | --- | --- | --- |
| RF-01 | Refugio tipado en JSON | Cumplido | Cumplido | `src/app/modelos/refugio.ts`, `public/datos/refugios.json` | Código/datos | — |
| RF-02 | Tarjeta y `httpResource` seguro | Parcial | Cumplido | `tarjeta-refugio.ts`, `refugios.service.ts` (`defaultValue`, `hasValue`); `refugios.service.spec.ts` | Test | — |
| RF-03 | `/refugios` y detalle con resolver | Parcial | Cumplido | `app.routes.ts`, `refugio.resolver.ts`; `refugio.resolver.spec.ts` | Test | — |
| RF-04 | Hija diferida en el refugio | Pendiente | Cumplido | `app.routes.ts` (`refugios/:id` con hijos `resumen` y `servicios`); `docs/EVIDENCIAS.md` §9.3 | Build | — |
| RF-05 | Zona de guías y beta `canMatch` | Parcial | Cumplido | `app.routes.ts` (`admin` + `panel`), `beta.guard.ts`; `beta.guard.spec.ts` | Test | — |
| RF-06 | Formulario con `canDeactivate` | Parcial | Cumplido | `app.routes.ts` (`planear` y `contacto`); `cambios.guard.spec.ts` | Test | — |
| RF-07 | Pruebas, tabla de build y respaldo | Parcial | Cumplido | `docs/EVIDENCIAS.md` §9.2–§9.4; `public/_redirects`, `vercel.json` | Build | — |
| RF-08 | Presentación de 5 minutos | No verificable | No verificable | — | Histórico | Actividad externa sin evidencia en el repositorio. **No se inventa** ninguna presentación, fecha ni resultado. |

## Requisitos parciales y no verificables

| Referencia | Requisito | Estado actual | Qué falta | Cómo se completaría |
| --- | --- | --- | --- | --- |
| N01-06 — Capturas de navegador y pruebas | Capturas de navegador y pruebas | Parcial | `docs/evidencias/pruebas.png` | Ejecutar `npm test -- --watch=false` en una terminal y capturar la pantalla según `docs/EVIDENCIAS.md` §9.8. |
| N11-10 — Publicación en internet | Publicación en internet | No verificable | URL publicada y comprobación del despliegue | Publicar la SPA y verificar la URL real. |
| RF-08 — Presentación de 5 minutos | Presentación de 5 minutos | No verificable | Evidencia de la presentación | Preparar y presentar la actividad, y registrar su evidencia fuera del repositorio. |

## Limitaciones declaradas

| Limitación | Requisitos afectados | Documentación |
| --- | --- | --- |
| No hay backend real ni autenticación de servidor | N02, N08, N09 | `docs/ARQUITECTURA.md` §11 |
| Opiniones añadidas solo en memoria | N09, RF-02 | `docs/README.md` |
| Beta del mapa 3D no persistida | N08, RF-05 | `docs/NOTAS-VERSION.md` |
| Mapa 3D simulado en SVG | N07, RF-05 | `docs/ARQUITECTURA.md` §11 |
| Sin suite E2E automatizada | N11 | `docs/EVIDENCIAS.md` §9.8 |
| Sin captura `pruebas.png` | N01-06 | `docs/EVIDENCIAS.md` §9.8 |
| Sin URL publicada | N11-10 | `docs/EVIDENCIAS.md` §9.7 |
| Sin evidencia de presentación | RF-08 | — |

## Reglas de calidad transversales

Estas reglas **no forman parte de los 99 requisitos** de la auditoría y no se cuentan en los totales.

| Regla | Comprobación | Estado |
| --- | --- | --- |
| Sin `any` | Búsqueda en `src/**/*.ts` | Cumplido |
| Sin resultados falsos | Datos y pruebas reales | Cumplido |
| Sin formularios sin validar | Pruebas de validación | Cumplido |
| Sin enlaces rotos | Rutas y pruebas de navegación; no se ha repetido una pasada manual completa | Parcial |
| Sin `TODO`/`FIXME` sin documentar | Búsqueda en `src` y `public` | Cumplido |
| Sin mutación externa de signals | Servicios con métodos públicos | Cumplido |
| Sin peticiones pendientes en tests | `HttpTestingController.verify()` | Cumplido |
| Pruebas automatizadas separadas de verificación manual | Tipos de evidencia de esta matriz | Cumplido |

> La regla «Sin enlaces rotos» se mantiene como **Parcial** porque las rutas se comprueban con tests de navegación y con la tabla de rutas, pero no se ha realizado una nueva pasada manual completa por navegador después de las fases 1–7. No se presenta como verificación manual.
