# Evidencias de ejecución

Resultados reales obtenidos durante el desarrollo. No se incluyen resultados inventados.

> **Nota de vigencia.** Las secciones 1–8 son el registro histórico del desarrollo y de la línea base. Los resultados actuales de la Fase 8 (punto 9 de la auditoría) están en la **sección 9**. Cuando una cifra de las secciones 1–8 difiere de la sección 9, la vigente es la de la sección 9.

## 1. Entorno

| Herramienta | Versión |
| --- | --- |
| Node.js | v24.15.0 |
| npm | 11.12.1 |
| Angular CLI | 22.3.0 |
| Angular | 22.3.2 |
| TypeScript | 6.0.3 |
| Vitest | 5.1.2 |
| RxJS | 7.8.2 |
| jsdom | 31.0.1 |
| Git | 2.52.0 |

## 2. Pruebas unitarias

Comando:

```bash
npm test -- --watch=false
```

Resultado de la última ejecución:

```text
 Test Files  20 passed (20)
      Tests  64 passed (64)
   Duration  6.80s
```

Archivos de test:

| Área | Archivos |
| --- | --- |
| Shell | `app.spec.ts`, `app.routes.spec.ts` |
| Componentes | `footer.spec.ts` |
| Guards | `sesion.guard.spec.ts`, `favoritos.guard.spec.ts`, `beta.guard.spec.ts`, `cambios.guard.spec.ts` |
| Resolvers | `sendero.resolver.spec.ts`, `refugio.resolver.spec.ts` |
| Servicios | `auth`, `catalogo`, `config`, `favoritos`, `mochila`, `opiniones`, `recientes`, `refugios` |
| Formularios | `contacto.spec.ts`, `login.spec.ts`, `planear.spec.ts` |

Cobertura funcional de las pruebas:

- Rutas obligatorias, redirección de `/ayuda`, comodín final, rutas hijas, guards y resolvers.
- Servicios HTTP con `HttpTestingController` y verificación de cero peticiones pendientes.
- Persistencia en `localStorage`, incluida la lectura defensiva.
- Login correcto, credenciales inválidas y relleno de cuentas demo.
- Validación y envío de contacto y planificación.
- `tieneCambios()` y guard de salida.
- `window.confirm` espiado con `vi.spyOn`.

## 3. Build de producción

Comando:

```bash
npm run build
```

Resultado:

```text
Initial chunk files | Names           |  Raw size | Estimated transfer size
main-5HYUSA7J.js    | main            | 312.86 kB | 83.65 kB
styles-JNCBLJNA.css | styles          |   7.24 kB |  2.11 kB
                    | Initial total   | 320.10 kB | 85.76 kB
```

- Build correcto sin errores.
- Salida en `dist/senderos/browser`.
- `public/_redirects` copiado al build.
- Carga perezosa verificada: cada página genera su propio chunk.
- Presupuestos de tamaño respetados.

## 4. Verificación en navegador

Servidor de desarrollo:

```bash
npm start -- --port 4200
```

Se recorrieron las rutas principales con el navegador integrado y se comprobó que no había errores en consola.

| Ruta | Comprobación | Resultado |
| --- | --- | --- |
| `/` | Hero, destacados, refugios y seguridad | Correcto |
| `/senderos` | 8 tarjetas, buscador, filtros y orden | Correcto |
| `/senderos/canon-viento` | Resumen con datos y pestañas | Correcto |
| `/senderos/canon-viento/fotos` | Galería y visor | Correcto |
| `/senderos/canon-viento/mapa` | SVG y perfil de elevación | Correcto |
| `/senderos/canon-viento/opiniones` | 3 opiniones iniciales | Correcto |
| `/senderos/canon-viento/planear` | Formulario y guard | Correcto |
| `/refugios` | 6 refugios vía `httpResource` | Correcto |
| `/refugios/refugio-canon` | Detalle del refugio | Correcto |
| `/guia` | Guía de seguridad | Correcto |
| `/ayuda` | Redirección a `/guia` | Correcto |
| `/contacto` | Validación y envío simulado | Correcto |
| `/login` | Acceso demo y activación de beta | Correcto |
| `/mapa-3d` | Bloqueada sin beta; accesible con beta y sesión | Correcto |
| `/ruta-inexistente` | Página 404 | Correcto |

### Flujos comprobados manualmente

- **Login demo:** `visitante@cumbre.demo` / `cumbre2026` inicia sesión y vuelve a `/`.
- **Favoritos:** guardar una ruta en `/senderos` y verla en `/favoritos` (1 tarjeta, “1 sendero guardado”).
- **Beta:** activar la beta en `/login`, abrir `/mapa-3d` y ver el panel beta con la sesión activa.
- **Cambios sin guardar:** escribir en `#plan-nombre`, pulsar “Resumen” y comprobar el `confirm` nativo; al cancelar se permanece en `/planear`, al aceptar se navega a `/senderos/canon-viento`.
- **Contacto:** el formulario vacío muestra tres errores; con datos válidos aparece “Mensaje enviado” y el contador vuelve a `0 / 500 caracteres`.
- **Opiniones:** añadir una opinión pasa de 3 a 4 tarjetas y muestra “Ana Montaña”.
- **Planear:** guardar una salida muestra la confirmación con fecha y participantes; el plan queda en `senderos.planes.v1`.

## 5. Capturas

| Captura | Archivo |
| --- | --- |
| Inicio | [`docs/evidencias/inicio.jpeg`](evidencias/inicio.jpeg) |
| Catálogo | [`docs/evidencias/catalogo.jpeg`](evidencias/catalogo.jpeg) |
| 404 | [`docs/evidencias/404.jpeg`](evidencias/404.jpeg) |

## 6. Comprobaciones de calidad

```text
grep "any|TODO|FIXME|HACK" en src/*.ts   → sin coincidencias
grep "TODO|FIXME|HACK" en public/        → sin coincidencias
```

- Sin `any` explícito en el código TypeScript.
- Sin marcadores pendientes sin documentar.
- Sin peticiones HTTP pendientes en los tests.
- Sin enlaces internos rotos detectados en la navegación manual.

## 7. Limitaciones de las evidencias

- Las pruebas son unitarias/de integración de componentes; no hay suite E2E automatizada.
- La verificación de navegador es manual y depende de la red para las imágenes de Unsplash.
- Los resultados corresponden a la máquina de desarrollo indicada en el entorno; otras versiones de Node o del navegador pueden variar.

## 8. Fase 0 — verificación de línea base (2026-12-03)

Esta sección se añadió al iniciar el plan de corrección. No sustituye las secciones anteriores: las secciones 1–7 son el registro histórico del desarrollo. Aquí solo se recogen los comandos ejecutados y sus salidas reales en esta máquina.

### 8.1 Entorno comprobado

| Herramienta | Versión |
| --- | --- |
| Node.js | v24.15.0 |
| npm | 11.12.1 |
| Angular CLI | 22.3.0 |
| Angular | 22.3.2 |
| TypeScript | 6.0.3 |
| Vitest | 5.1.2 |
| Sistema | win32 x64 |

Espacio libre en `C:` al iniciar: **8,35 GB**.

### 8.2 Instalación

Comando:

```bash
npm ci
```

Resultado real:

```text
added 292 packages, and audited 293 packages in 31s
found 0 vulnerabilities
```

### 8.3 Pruebas

Comando:

```bash
npm test -- --watch=false
```

Resultado real:

```text
 Test Files  20 passed (20)
      Tests  64 passed (64)
   Duration  6.67s
```

La compilación previa de la suite terminó correctamente en 3,968 s.

### 8.4 Build de producción

Comando:

```bash
npm run build
```

Resultado real:

```text
Initial chunk files | Names           |  Raw size | Estimated transfer size
main-5HYUSA7J.js    | main            | 312.86 kB |                83.65 kB
styles-JNCBLJNA.css | styles          |   7.24 kB |                 2.11 kB
                    | Initial total   | 320.10 kB |                85.76 kB
```

- Build correcto, sin errores.
- Salida real: `dist/senderos/browser`.
- Chunks perezosos listados: 15 en la salida y 10 adicionales.
- Chunk más pesado listado: `chunk-BjlE-FBr.js`, 55,97 kB en bruto y 14,18 kB estimados de transferencia.
- Presupuestos de tamaño respetados.

### 8.5 Alcance de esta comprobación

- No se modificó ningún archivo de `src/`.
- El único archivo modificado en esta fase es este documento.
- No se ejecutó una verificación manual nueva en navegador durante la Fase 0.
- No se revalidaron en esta fase las rutas, los estados de error ni los flujos descritos en las secciones 4–6.
- No se marca ningún requisito de la guía como cumplido con esta evidencia; solo se acredita que la base instala, pasa las pruebas existentes y compila.

## 9. Fase 8 — Evidencias del punto 9 (2026-12-09)

Esta sección recoge las evidencias del punto 9 de la auditoría. Todos los
resultados proceden de comandos ejecutados en esta máquina el 2026-12-09
(hora local; el registro del build usa UTC y marca `2026-12-10T04:53:37Z`).
No se modificó ningún archivo de `src/` para obtenerlas.

### 9.1 Entorno y alcance

| Herramienta | Versión |
| --- | --- |
| Node.js | v24.15.0 |
| npm | 11.12.1 |
| Angular CLI | 22.3.0 |
| Angular | 22.3.2 |
| TypeScript | 6.0.3 |
| Vitest | 5.1.2 |
| Sistema | win32 x64 |

Alcance de esta fase:

- Ejecutar y registrar la suite completa y el build de producción.
- Documentar los errores TypeScript TS2322 y TS2741 con las interfaces reales.
- Probar el comportamiento de la aplicación ante un nombre de archivo erróneo.
- Actualizar únicamente este documento y crear archivos dentro de `docs/evidencias/`.

### 9.2 Pruebas unitarias

Comando ejecutado:

```bash
npm test -- --watch=false
```

Resultado real:

```text
 Test Files  34 passed (34)
      Tests  146 passed (146)
   Start at  23:53:17
   Duration  7.71s (environment 79%, setup 11%, tests 7%, import 3%, transform 1%)
```

La compilación previa de la suite terminó correctamente en 4,805 s.

- Archivos de prueba: **34**.
- Pruebas: **146**, todas correctas.
- Salida completa guardada en [`docs/evidencias/pruebas.txt`](evidencias/pruebas.txt).
- No se eliminó ni debilitó ninguna prueba existente.
- La captura de pantalla del terminal queda **pendiente**: este entorno no
  puede capturar la ventana del terminal de forma auténtica. El procedimiento
  manual se describe en la sección 9.8.

### 9.3 Build de producción y lazy chunks

Comando ejecutado:

```bash
npm run build -- --verbose
```

Resultado real de los chunks iniciales:

```text
Initial chunk files | Names           |  Raw size | Estimated transfer size
main-OLLFEJHD.js    | main            | 315.25 kB |                83.98 kB
styles-JNCBLJNA.css | styles          |   7.24 kB |                 2.11 kB
                    | Initial total   | 322.49 kB |                86.09 kB
```

Chunks perezosos generados (32 en total):

| Archivo | Nombre | Bruto | Transferencia |
| --- | --- | ---: | ---: |
| `chunk-B9h2MtXv.js` | — | 55.92 kB | 14.17 kB |
| `chunk-Dtqq4pa9.js` | inicio | 16.69 kB | 4.91 kB |
| `chunk-BPzTG2Gk.js` | planear | 13.60 kB | 4.14 kB |
| `chunk-BQxU-5Pi.js` | guia-seguridad | 12.53 kB | 3.75 kB |
| `chunk-CQsR7phN.js` | senderos | 10.76 kB | 3.45 kB |
| `chunk-ZbscXPe7.js` | opiniones | 10.32 kB | 3.47 kB |
| `chunk-aedOdT7P.js` | login | 9.93 kB | 3.19 kB |
| `chunk-cRispjrA.js` | contacto | 8.33 kB | 2.68 kB |
| `chunk-5bJlkNw_.js` | resumen | 7.93 kB | 2.60 kB |
| `chunk-BkM7LIb7.js` | detalle-refugio | 7.67 kB | 2.61 kB |
| `chunk-DLvtN2O6.js` | mapa | 7.22 kB | 2.48 kB |
| `chunk-Cp-oA67b.js` | detalle-sendero | 7.17 kB | 2.44 kB |
| `chunk-BTP83xq0.js` | — | 6.93 kB | 2.10 kB |
| `chunk-iFmEpQcK.js` | acerca | 6.89 kB | 2.38 kB |
| `chunk-B-Ntmuud.js` | mapa-3d | 5.41 kB | 1.97 kB |
| `chunk-C3WcJF8j.js` | refugios | 5.26 kB | 2.02 kB |
| `chunk-BhqTtU7q.js` | panel | 5.13 kB | 1.93 kB |
| `chunk-B_-YQ3t5.js` | por-region | 4.70 kB | 1.89 kB |
| `chunk-BSLJcUf5.js` | — | 4.55 kB | 1.60 kB |
| `chunk-BeHbKr-H.js` | favoritos | 4.33 kB | 1.72 kB |
| `chunk-CvGIp8Bx.js` | fotos | 4.27 kB | 1.57 kB |
| `chunk-C7Wk8ofE.js` | no-encontrada | 3.15 kB | 1.24 kB |
| `chunk-ci9KpEOe.js` | — | 2.17 kB | 939 bytes |
| `chunk-8IXRtXtC.js` | — | 2.13 kB | 942 bytes |
| `chunk-BcRGz1dC.js` | servicios | 1.72 kB | 803 bytes |
| `chunk-BKRSswoR.js` | — | 1.16 kB | 618 bytes |
| `chunk-BKnS_eJ4.js` | resumen | 1.11 kB | 600 bytes |
| `chunk-BXk6Hh9s.js` | — | 1.06 kB | 560 bytes |
| `chunk-CRFSknFm.js` | — | 772 bytes | 772 bytes |
| `chunk-D83ZN9et.js` | — | 162 bytes | 162 bytes |
| `chunk-B8BdRl8B.js` | admin-routes | 155 bytes | 155 bytes |
| `chunk-CHHU37Wm.js` | — | 137 bytes | 137 bytes |

- Build correcto, sin errores.
- Salida real: `dist/senderos/browser`.
- Chunk perezoso mayor: **`chunk-B9h2MtXv.js`**, 55,92 kB en bruto y
  14,17 kB estimados de transferencia. La salida no le asigna nombre.
- Presupuestos de `angular.json` respetados: initial con aviso en 500 kB y
  error en 1 MB; estilos de componente con aviso en 4 kB y error en 8 kB.
- Salida completa guardada en
  [`docs/evidencias/build-verbose.txt`](evidencias/build-verbose.txt).
- El archivo contiene la salida completa del comando; el resumen de chunks es
  el mostrado arriba.

### 9.4 Comparación antes/después

Línea base tomada de la sección 8.4 (Fase 0) y resultado actual de la
sección 9.3:

| Métrica | Antes (Fase 0) | Después (Fase 8) | Diferencia |
| --- | ---: | ---: | ---: |
| `main` bruto | 312.86 kB | 315.25 kB | +2.39 kB |
| `main` transferencia | 83.65 kB | 83.98 kB | +0.33 kB |
| `styles` bruto | 7.24 kB | 7.24 kB | 0 |
| `styles` transferencia | 2.11 kB | 2.11 kB | 0 |
| Initial total bruto | 320.10 kB | 322.49 kB | +2.39 kB |
| Initial total transferencia | 85.76 kB | 86.09 kB | +0.33 kB |
| Chunks perezosos | 25 | 32 | +7 |
| Chunk perezoso mayor | 55.97 kB | 55.92 kB | −0.05 kB |

El incremento del initial total (+2,39 kB en bruto, +0,33 kB estimados) es
pequeño y se explica por las páginas, componentes y rutas añadidos en las
fases 1–7. No existe una medición intermedia por fase, por lo que no se
atribuye el incremento a un archivo concreto. Los chunks perezosos pasaron de
25 a 32 por las nuevas páginas y secciones diferidas. El chunk perezoso mayor
apenas cambió de tamaño y sigue siendo el bloque compartido sin nombre.

### 9.5 Errores TypeScript TS2322 y TS2741

Se reprodujeron ambos errores con las interfaces reales del proyecto, usando
un archivo temporal `evidencias-tipos.ts` en la raíz, fuera de `src/`. El
archivo se eliminó después de capturar las salidas.

Comando:

```bash
npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module preserve --moduleResolution bundler evidencias-tipos.ts
```

Salida real (exit code 1):

```text
evidencias-tipos.ts(4,14): error TS2741: Property 'tieneAgua' is missing in type '{ id: string; nombre: string; capacidad: number; senderoId: string; servicios: "camas"[]; descripcion: string; imagen: string; ubicacion: string; }' but required in type 'Refugio'.
evidencias-tipos.ts(21,3): error TS2322: Type 'string' is not assignable to type 'number'.
```

- **TS2741:** faltaba la propiedad obligatoria `tieneAgua: boolean` en un
  objeto `Refugio`.
- **TS2322:** se asignó `'ocho'` (tipo `string`) a `distanciaKm`, declarado
  como `number` en `Sendero`.
- Corrección comprobada: añadir `tieneAgua: true` y usar `distanciaKm: 8`.
  El mismo comando terminó con exit code 0 y sin errores.

Fragmento, comandos, salidas y corrección completos en
[`docs/evidencias/tipos-ts2322-ts2741.txt`](evidencias/tipos-ts2322-ts2741.txt).

### 9.6 Prueba del nombre de archivo erróneo

Objetivo: comprobar el comportamiento real cuando el archivo de datos de
refugios no existe. La prueba se hizo **exclusivamente sobre una copia
temporal del build**, sin tocar `src/`, `public/` ni el build original.

Método:

1. Copiar `dist/senderos/browser` a una carpeta temporal.
2. En la copia, renombrar `datos/refugios.json` a
   `datos/refugios-inexistente.json`.
3. Servir la copia con un servidor estático local con fallback SPA en
   `http://127.0.0.1:4319`.
4. Abrir `/refugios`, observar la red, la consola y la interfaz.
5. Pulsar «Reintentar» y comprobar la nueva petición.
6. Eliminar la copia temporal y el servidor al terminar.

Resultados reales:

- `GET /refugios` → **200** (la navegación SPA sigue funcionando).
- `GET /datos/refugios.json` → **404** (nombre de archivo inexistente).
- Consola del navegador:
  `Failed to load resource: the server responded with a status of 404 (Not Found)`
  para `http://127.0.0.1:4319/datos/refugios.json`.
- La interfaz mostró el estado de error:
  - «Algo no ha ido bien.»
  - «No se pudieron cargar los refugios. Revisa tu conexión.»
  - Botón «Reintentar».
- Al pulsar «Reintentar» se emitió una **segunda** petición
  `GET /datos/refugios.json` → **404**. La interfaz permaneció en el estado de
  error y siguió renderizando la página sin errores de ejecución adicionales
  en la consola.
- Captura real de la interfaz:
  [`docs/evidencias/archivo-erroneo.png`](evidencias/archivo-erroneo.png).

### 9.7 Publicación y URL

No existe una URL publicada verificable en el repositorio. Las únicas
referencias encontradas son:

- `vercel.json`, con `outputDirectory: dist/senderos/browser` y rewrites SPA.
- `public/_redirects`, con la regla de fallback para Netlify.

No se realizó ningún despliegue durante esta fase y no se inventa ninguna
URL. Por tanto, la evidencia de «URL publicada» queda **pendiente / no
verificable** hasta que exista un despliegue real y se pueda comprobar su
contenido.

### 9.8 Limitaciones y evidencias pendientes

- **Captura de pruebas (`pruebas.png`): pendiente.** El entorno no puede
  capturar de forma auténtica la ventana del terminal. Para completarla:
  1. Ejecutar `npm test -- --watch=false` en una terminal.
  2. Capturar la pantalla con la Herramienta de recorte de Windows
     (`Win` + `Shift` + `S`).
  3. Guardar la imagen como `docs/evidencias/pruebas.png`.
  Mientras no exista el archivo, no se enlaza como si estuviera hecho. La
  salida textual real sí está en `docs/evidencias/pruebas.txt`.
- **URL publicada: pendiente.** No hay despliegue ni URL que verificar. No se
  realizó ningún despliegue.
- **Prueba del archivo erróneo:** realizada sobre una copia temporal del
  build. No se probó en el dominio de producción porque no existe URL
  publicada.
- **Alcance:** las pruebas siguen siendo unitarias/de integración; no hay
  suite E2E automatizada. No se auditó diseño visual, móvil, accesibilidad con
  lector de pantalla ni otros navegadores.
- **Imágenes remotas:** las imágenes de Unsplash no se verificaron en esta
  fase.
- No se inició el punto 10. No se modificaron `docs/MATRIZ-REQUISITOS.md` ni
  `docs/NOTAS-VERSION.md`.
