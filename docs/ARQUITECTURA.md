# Arquitectura

## 1. Visión general

SENDEROS 2.0 es una **SPA Angular 22 standalone y zoneless**. No hay servidor de aplicación: los datos viajan como JSON estático y el estado de usuario se guarda en `localStorage`. La aplicación se organiza por capas ligeras:

```text
┌─────────────────────────────────────────────────────────────┐
│ Presentación                                                │
│  App shell · Navbar · Footer · páginas · componentes UI     │
└──────────────────────────┬──────────────────────────────────┘
                           │ signals, inputs/outputs, router
┌──────────────────────────▼──────────────────────────────────┐
│ Estado y casos de uso                                       │
│  AuthService · FavoritosService · RecientesService          │
│  MochilaService · ConfigService · OpinionesService          │
└──────────────────────────┬──────────────────────────────────┘
                           │ HttpClient / httpResource
┌──────────────────────────▼──────────────────────────────────┐
│ Acceso a datos                                              │
│  CatalogoService · RefugiosService · JSON en public/datos   │
└─────────────────────────────────────────────────────────────┘
```

No se usa NgRx ni un store externo: el estado compartido se modela con **signals privados** y selectores `computed`. Los componentes consumen señales de solo lectura y llaman a métodos de los servicios.

## 2. Stack y configuración

| Pieza | Versión / decisión |
| --- | --- |
| Angular | 22.3.2 |
| Angular CLI / build | 22.3.0 |
| TypeScript | 6.0.3 (`~6.0.2`) |
| RxJS | 7.8.2 |
| Vitest | 5.1.2 |
| jsdom | 31.0.1 |
| Estilos | CSS global + CSS por componente |
| Cambio de detección | Zoneless (`provideZonelessChangeDetection` por defecto del CLI) |
| Router | `provideRouter` con `withComponentInputBinding()` y `withInMemoryScrolling()` |
| HTTP | `provideHttpClient(withFetch())` |

El proyecto se generó con:

```bash
npx @angular/cli@22.3.0 new senderos --directory . --style=css --routing --ssr=false --zoneless --test-runner=vitest --ai-config=none --package-manager=npm --defaults
```

## 3. Estructura de carpetas

```text
src/
  app/
    app.ts / app.html / app.css          shell con skip link, navbar, router-outlet y footer
    app.config.ts                        providers globales
    app.routes.ts                        rutas lazy, títulos, guards y resolvers
    componentes/                         UI reutilizable sin lógica de negocio
      buscador/                          input controlado con model()
      filtros/                           selects con model() y output()
      tarjeta-sendero/                   tarjeta con input.required y output
      tarjeta-refugio/                   tarjeta de refugio
      imagen-con-fallback/               imagen con onerror y SVG local
      indicador-carga/                   estado de carga accesible
      mensaje-error/                     error con reintento opcional
      estado-vacio/                      estado vacío con proyección de acciones
      navbar/ footer/                    navegación y pie
    datos/club.ts                        constantes y cuentas demo
    guardas/                             guards funcionales
    modelos/                             interfaces y tipos de dominio
    paginas/                             páginas y páginas hijas
    resolvers/                           ResolveFn
    servicios/                           estado, HTTP y persistencia
  public/
    datos/*.json                         fuente de verdad de los datos
    imagenes/*.svg                       respaldos locales
  styles.css                             design system global
docs/                                    documentación y evidencias
```

## 4. Enrutado

Todas las páginas se cargan con `loadComponent` y `import()` dinámico. Las rutas tienen `title` para actualizar el título del documento.

| Ruta | Carga | Guard / resolver |
| --- | --- | --- |
| `''` | `Inicio` | — |
| `senderos` | `Senderos` | — |
| `senderos/:id` | `DetalleSendero` | `senderoResolver` |
| `senderos/:id` (hija `''`) | `Resumen` | `senderoResolver` |
| `senderos/:id/fotos` | `Fotos` | `senderoResolver` |
| `senderos/:id/mapa` | `Mapa` | `senderoResolver` |
| `senderos/:id/opiniones` | `Opiniones` | `senderoResolver` |
| `senderos/:id/planear` | `Planear` | `senderoResolver` + `cambiosGuard` |
| `favoritos` | `Favoritos` | `favoritosGuard` |
| `refugios` | `Refugios` | — |
| `refugios/:id` | `DetalleRefugio` | `refugioResolver` |
| `guia` | `GuiaSeguridad` | — |
| `ayuda` | redirección a `guia` | `pathMatch: 'full'` |
| `contacto` | `Contacto` | — |
| `login` | `Login` | — |
| `mapa-3d` | `Mapa3D` | `betaGuard` (`canMatch`) + `sesionGuard` (`canActivate`) |
| `**` | `NoEncontrada` | última ruta |

`withComponentInputBinding()` permite que `id`, `sendero` y `refugio` lleguen como `input()` a los componentes activados. Los resolvers devuelven datos ya listos para la vista.

### Resolver de sendero

`senderoResolver` usa `CatalogoService.obtenerPorId$()` y transforma `undefined` en `null`. La página muestra un estado vacío si el identificador no existe, sin romper la navegación.

### Resolver de refugio con `RedirectCommand`

`refugioResolver` devuelve el refugio o un `RedirectCommand` hacia `/refugios` cuando el id no existe. Esto demuestra el uso de `RedirectCommand` dentro de un `ResolveFn` sin lanzar errores manuales.

```ts
return refugios.obtenerPorId$(id).pipe(
  map((refugio) =>
    refugio ??
    new RedirectCommand(router.parseUrl('/refugios'), {
      skipLocationChange: false,
    }),
  ),
);
```

## 5. Estado con signals

Los servicios exponen señales de solo lectura:

```ts
private readonly _favoritos = signal<readonly string[]>(this.leer());
readonly favoritos = this._favoritos.asReadonly();
readonly total = computed(() => this._favoritos().length);
```

Reglas seguidas:

- El signal privado solo se modifica dentro del servicio con `set()` o `update()`.
- Los componentes no escriben en señales ajenas; llaman a métodos (`agregar`, `alternar`, `limpiar`).
- Los valores derivados se calculan con `computed` (`total`, `vacio`, `regiones`, `destacados`, `filtrados`, `media`).
- Los formularios usan `model()`/`output()` en componentes de UI y `input.required()` para datos obligatorios.

### Servicios

| Servicio | Responsabilidad | Persistencia |
| --- | --- | --- |
| `CatalogoService` | Carga única de senderos, filtros, orden y búsqueda por id. | No |
| `RefugiosService` | `httpResource` para refugios, filtros por sendero y consulta para resolver. | No |
| `OpinionesService` | Carga de opiniones, filtro por sendero, media y alta local. | No (memoria) |
| `FavoritosService` | Alta, baja, alternancia y limpieza de ids favoritos. | `senderos.favoritos.v1` |
| `RecientesService` | Historial de hasta 5 rutas vistas. | `senderos.recientes.v1` |
| `AuthService` | Sesión demo con dos cuentas y roles. | `senderos.sesion.v1` |
| `MochilaService` | Lista de equipamiento y contador de pendientes. | No |
| `ConfigService` | Interruptor de la beta del mapa 3D. | No (se reinicia al recargar) |

`CatalogoService` cachea la petición con `shareReplay({ bufferSize: 1, refCount: false })` para que las distintas páginas no repitan la descarga. `RefugiosService` usa `httpResource` y expone `isLoading`, `error`, `hasValue` y `value` a través de señales derivadas.

## 6. Datos

`public/datos/senderos.json` contiene 8 rutas con:

- id, nombre, descripción, región y dificultad;
- distancia, duración y desnivel;
- imagen, punto de inicio y coordenadas ficticias;
- recomendaciones, equipamiento y fotos.

`public/datos/refugios.json` contiene 6 refugios con `senderoId` válido. `public/datos/opiniones.json` contiene 18 opiniones repartidas entre las rutas.

Los datos se validaron con Node antes de integrarlos. La aplicación muestra avisos explícitos de que las ubicaciones y los mapas son ficticios.

## 7. Formularios con Signal Forms

Se usa la API estable de Angular 22:

```ts
protected readonly modelo = signal<ModeloContacto>({ ...MODELO_INICIAL });

protected readonly formulario = form(this.modelo, (camino) => {
  required(camino.nombre, { message: 'El nombre es obligatorio.' });
  email(camino.correo, { message: 'Introduce un correo válido.' });
  minLength(camino.mensaje, 20, { message: '...' });
  maxLength(camino.mensaje, 500, { message: '...' });
});
```

Plantilla:

```html
<form [formRoot]="formulario" novalidate>
  <input [formField]="formulario.nombre" />
  @if (errorDe('nombre'); as error) {
    <p class="error-campo">{{ error }}</p>
  }
</form>
```

Campos y validaciones:

- **Contacto**: nombre, correo y mensaje; `required`, `email`, `minLength`, `maxLength`.
- **Opiniones**: autor, puntuación y comentario; `required`, `minLength`, `maxLength`, `min`, `max`.
- **Planear**: nombre, correo, fecha, participantes y observaciones; `required`, `email`, `minLength`, `maxLength`, `min`, `max` y un validador `validate` para fechas pasadas.

Tras un envío correcto se usa `formulario().reset(valorInicial)` para limpiar valores, `touched` y `dirty`, evitando que aparezcan errores de obligatoriedad sobre un formulario ya enviado.

### Protección de cambios

`Planear` implementa `ConCambios`:

```ts
export interface ConCambios {
  tieneCambios(): boolean;
}

export const cambiosGuard: CanDeactivateFn<ConCambios> = (componente) => {
  if (!componente?.tieneCambios()) {
    return true;
  }
  return window.confirm('Tienes cambios sin guardar. ¿Quieres abandonar la página y perderlos?');
};
```

`window.confirm` se puede espiar en tests con `vi.spyOn(window, 'confirm')`, por lo que el guard es testeable sin depender de un diálogo real.

## 8. Guards

| Guard | Tipo | Comportamiento |
| --- | --- | --- |
| `sesionGuard` | `CanActivateFn` | Si no hay sesión, redirige a `/login?returnUrl=...`. |
| `favoritosGuard` | `CanActivateFn` | Igual que el anterior, añade `motivo=favoritos`. |
| `betaGuard` | `CanMatchFn` | Devuelve `inject(ConfigService).beta()`; si es `false`, la ruta no coincide y cae en `**`. |
| `cambiosGuard` | `CanDeactivateFn<ConCambios>` | Pregunta con `window.confirm` si hay cambios. |

`Login.destinoSeguro()` solo acepta rutas internas que empiezan por `/` y no por `//`, evitando redirecciones abiertas.

## 9. Interfaz y accesibilidad

- Paleta de montaña con variables CSS (`--bosque`, `--verde`, `--naranja`, `--beige`, etc.).
- Tipografía serif para títulos y sans para cuerpo.
- Componentes reutilizables con estados de carga, error y vacío.
- Skip link al contenido principal.
- `aria-label`, `aria-current`, `aria-pressed`, `aria-live` y `aria-invalid` en los puntos clave.
- Formularios con `label` asociado y errores descritos con `aria-describedby`.
- Navegación móvil con menú desplegable y foco visible.
- Imágenes con `alt` y respaldo local.
- Mapas SVG con `role="img"` y descripción textual.

## 10. Persistencia local

| Clave | Contenido | Formato |
| --- | --- | --- |
| `senderos.favoritos.v1` | ids de senderos favoritos | array de strings |
| `senderos.recientes.v1` | últimas 5 rutas vistas | array de strings |
| `senderos.sesion.v1` | usuario demo | objeto `Usuario` |
| `senderos.planes.v1` | planes de salida confirmados | array de objetos |

Todos los accesos a `localStorage` están protegidos con `try/catch` y con `isPlatformBrowser`, de modo que la aplicación no falla si el almacenamiento no está disponible.

## 11. Decisiones y compromisos

- **Sin backend**: simplifica el despliegue y hace reproducibles las pruebas; la autenticación es deliberadamente insegura y está documentada.
- **Datos ficticios**: evita implicaciones de seguridad y permite mapas/coordenadas inventados sin dañar datos reales.
- **Mapa SVG propio**: no añade dependencias de mapas ni claves de API; es visualmente coherente y accesible.
- **Unsplash + SVG local**: mejora la estética sin depender de que la red esté disponible.
- **Signal Forms**: se usa la API de Angular 22, no formularios reactivos clásicos, para cumplir el objetivo formativo.
- **Beta no persistida**: el interruptor vive en memoria para que la demo muestre el comportamiento de `canMatch` al recargar.

## 12. Riesgos y límites

- Las imágenes externas pueden cambiar de URL; el fallback local evita imágenes rotas, pero no garantiza la foto original.
- La autenticación local no protege datos reales.
- `httpResource` requiere red para cargar refugios; la interfaz muestra error y reintento.
- Los tests unitarios no sustituyen una prueba E2E completa; la verificación manual se documenta en [EVIDENCIAS.md](EVIDENCIAS.md).
