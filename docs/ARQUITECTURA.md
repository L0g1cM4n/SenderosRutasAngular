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
    admin/                               rutas y panel de guías (loadChildren)
    componentes/                         UI reutilizable sin lógica de negocio
      insignia-distancia/                insignia de distancia con input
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
    guards/                              guards funcionales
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
| `inicio` | redirección a `''` | `pathMatch: 'full'` |
| `acerca` | `Acerca` | — |
| `senderos` | `Senderos` | — |
| `senderos/:id` | `DetalleSendero` | `senderoResolver` |
| `senderos/:id` (hija `''`) | redirección a `resumen` | `pathMatch: 'full'` |
| `senderos/:id/resumen` | `Resumen` | `senderoResolver` |
| `senderos/:id/fotos` | `Fotos` | `senderoResolver` |
| `senderos/:id/mapa` | `Mapa` | `senderoResolver` |
| `senderos/:id/opiniones` | `Opiniones` | `senderoResolver` |
| `senderos/:id/planear` | `Planear` | `senderoResolver` + `cambiosGuard` |
| `favoritos` | `Favoritos` | `favoritosGuard` |
| `regiones/:region` | `PorRegion` | — |
| `refugios` | `Refugios` | — |
| `refugios/:id` | `DetalleRefugio` | `refugioResolver` |
| `refugios/:id` (hija `''`) | redirección a `resumen` | `pathMatch: 'full'` |
| `refugios/:id/resumen` | `ResumenRefugio` | `refugioResolver` |
| `refugios/:id/servicios` | `ServiciosRefugio` | `refugioResolver` |
| `guia` | `GuiaSeguridad` | — |
| `ayuda` | redirección a `guia` | `pathMatch: 'full'` |
| `contacto` | `Contacto` | `cambiosGuard` |
| `login` | `Login` | — |
| `admin` | `admin.routes.ts` (`loadChildren`) | `sesionGuard` |
| `mapa-3d` | `Mapa3D` | `betaGuard` (`canMatch`) |
| `no-encontrado` | `NoEncontrada` | — |
| `**` | `NoEncontrada` | última ruta |

`withComponentInputBinding()` permite que `id`, `sendero` y `refugio` lleguen como `input()` a los componentes activados. Los resolvers devuelven datos ya listos para la vista.

### Resolver de sendero

`senderoResolver` usa `CatalogoService.obtenerPorId$()`. Si el catálogo cargó y el identificador no existe, devuelve un `RedirectCommand` hacia `/no-encontrado`. Si la carga HTTP falla, devuelve `null` para que la vista muestre un estado de error con reintento, sin confundir un fallo de red con un sendero inexistente.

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
| `CatalogoService` | Carga perezosa de senderos con `httpResource`, filtros, orden y búsqueda por id. | No |
| `RefugiosService` | `httpResource` para refugios, filtros por sendero y consulta para resolver. | No |
| `OpinionesService` | `httpResource` de opiniones por sendero, media y alta local. | No (memoria) |
| `FavoritosService` | Alta, baja, alternancia y limpieza de ids favoritos. | `senderos.favoritos.v1` |
| `RecientesService` | Historial de hasta 3 rutas vistas, sin repetir. | `senderos.recientes.v1` |
| `AuthService` | Sesión demo con dos cuentas y roles. | `senderos.sesion.v1` |
| `MochilaService` | Lista de equipamiento y contador de pendientes (`@Service()`). | No |
| `ConfigService` | Interruptor de la beta del mapa 3D. | No (se reinicia al recargar) |

`CatalogoService`, `RefugiosService` y `OpinionesService` usan **`httpResource`**: una petición HTTP que expone carga, error y valor como signals. El catálogo y las opiniones activan la petición de forma perezosa; las opiniones reciben el `senderoId` como parámetro. `RefugiosService` añade `defaultValue: []` y `hasValue()` para leer la lista de forma segura antes de la primera respuesta y tras un error.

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
| `sesionGuard` | `CanActivateFn` | Si no hay sesión, redirige a `/login?returnUrl=...`. Protege `/admin`. |
| `favoritosGuard` | `CanActivateFn` | Comprueba que haya al menos un favorito; si no, redirige a `/senderos?aviso=sin-favoritos`. No depende de la sesión. |
| `betaGuard` | `CanMatchFn` | Devuelve `inject(ConfigService).beta()`; si es `false`, la ruta no coincide y cae en `**`. Protege `/mapa-3d` sin exigir sesión. |
| `cambiosGuard` | `CanDeactivateFn<ConCambios>` | Pregunta con `window.confirm` si hay cambios. Se aplica a `Planear` y `Contacto`. |

`Login.destinoSeguro()` solo acepta rutas internas que empiezan por `/` y no por `//`, evitando redirecciones abiertas.

### `canMatch` frente a `canActivate`

Ambos guards deciden si una navegación puede continuar, pero actúan en momentos distintos:

- **`CanActivateFn`** se ejecuta cuando la URL **ya ha coincidido** con una ruta. La ruta existe y el router intenta activarla; el guard puede permitir la entrada o devolver un `UrlTree` para redirigir. Es el tipo adecuado cuando la ruta debe seguir existiendo aunque el usuario no tenga permiso, como `/favoritos` o `/admin`.
- **`CanMatchFn`** se ejecuta **antes** de confirmar que la ruta coincide. Si devuelve `false`, el router ignora esa definición y sigue buscando otras rutas, incluida la comodín `**`. Sirve para activar o desactivar una ruta completa según una condición, como la beta del mapa 3D.

En este proyecto:

- `/mapa-3d` usa `canMatch: [betaGuard]`. Sin beta, la ruta **no existe** para el router y la navegación termina en la página 404. Con beta, se carga `Mapa3D` sin pedir sesión.
- `/favoritos` usa `canActivate: [favoritosGuard]`. La ruta existe siempre, pero si no hay favoritos se redirige al catálogo con un aviso.
- `/admin` usa `canActivate: [sesionGuard]`. La ruta existe, pero sin sesión redirige a `/login` conservando el destino.

La diferencia práctica es que `canMatch` **oculta** la ruta (no llega a coincidir) y `canActivate` **protege** una ruta que sí coincide.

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
| `senderos.recientes.v1` | últimas 3 rutas vistas, sin repetir | array de strings |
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
- `httpResource` requiere red para cargar senderos, refugios y opiniones; la interfaz muestra error y reintento.
- Los tests unitarios no sustituyen una prueba E2E completa; la verificación manual se documenta en [EVIDENCIAS.md](EVIDENCIAS.md).
