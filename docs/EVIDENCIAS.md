# Evidencias de ejecución

Resultados reales obtenidos durante el desarrollo. No se incluyen resultados inventados.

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
