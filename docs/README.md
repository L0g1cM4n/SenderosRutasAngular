# Documentación de SENDEROS 2.0

Esta carpeta reúne la documentación funcional, técnica y académica de la aplicación **SENDEROS 2.0 — Club de Montaña Cumbre**.

## Índice

1. [README principal](../README.md)
2. [Arquitectura](ARQUITECTURA.md)
3. [Bitácora de desarrollo](BITACORA.md)
4. [Evidencias de ejecución](EVIDENCIAS.md)
5. [Notas de versión](NOTAS-VERSION.md)
6. [Matriz de requisitos](MATRIZ-REQUISITOS.md)

## Qué es la aplicación

SPA Angular 22 con datos estáticos servidos desde `public/datos/` que permite:

- Explorar un catálogo de **8 senderos ficticios** con búsqueda, filtros y ordenación.
- Consultar el detalle de cada ruta y sus secciones de resumen, fotos, mapa, opiniones y planificación.
- Filtrar por región en `/regiones/:region` y volver al catálogo ordenado por distancia.
- Guardar favoritos e historial de las **3 últimas rutas** vistas en `localStorage`.
- Consultar **6 refugios ficticios** cargados con `httpResource`, con pestañas de resumen y servicios.
- Leer y añadir opiniones de ejemplo con puntuación entera.
- Planificar una salida con un formulario validado y protección frente a cambios sin guardar.
- Acceder con dos cuentas de demostración y activar una vista beta de mapa 3D.
- Navegar por una guía de seguridad, una página `/acerca`, una zona `/admin`, una página de contacto y una 404 personalizada.

## Puesta en marcha

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:4200/`.

### Credenciales

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Visitante | `visitante@cumbre.demo` | `cumbre2026` |
| Guía | `guia@cumbre.demo` | `cumbre2026` |

La cuenta de guía se usa para comprobar el rol dentro de la aplicación. La vista `/mapa-3d` se controla **solo** con la beta de `ConfigService` (no exige sesión). `/favoritos` se controla por la cantidad de favoritos guardados y `/admin` por la sesión iniciada.

## Rutas destacadas

| Ruta | Descripción |
| --- | --- |
| `/inicio` | Redirección a la portada. |
| `/acerca` | Página informativa del club. |
| `/regiones/:region` | Catálogo filtrado por región. |
| `/refugios/:id/resumen` | Resumen del refugio (pestaña por defecto). |
| `/refugios/:id/servicios` | Servicios y agua potable del refugio. |
| `/admin` | Panel de guías con `loadChildren` y `sesionGuard`. |
| `/mapa-3d` | Vista beta protegida por `canMatch`, sin sesión. |
| `/no-encontrado` | Página 404 explícita. |

## Comandos de verificación

```bash
npm test -- --watch=false
npm run build
```

Resultados reales de la última ejecución registrada: **34 archivos de test, 146 tests superados** y build de producción correcto (**322,49 kB brutos / 86,09 kB de transferencia**, 32 chunks perezosos). Consulta [EVIDENCIAS.md](EVIDENCIAS.md) §9.

## Despliegue estático

El build de producción queda en:

```text
dist/senderos/browser/
```

La SPA necesita que cualquier ruta desconocida devuelva `index.html`:

- **Netlify**: `public/_redirects` con `/* /index.html 200`.
- **Vercel**: `vercel.json` con `outputDirectory` y `rewrites`.
- **Nginx**: `try_files $uri $uri/ /index.html;`.
- **Apache**: regla `FallbackResource /index.html` o equivalente.

No se incluye SSR ni prerenderizado: el proyecto se ha configurado como SPA zoneless.

## Datos y privacidad

- Los JSON de `public/datos/` son ficticios y están versionados.
- Las cuentas demo no se envían a ningún servidor.
- Favoritos, historial, sesión y planes se guardan solo en el navegador.
- No se recogen datos personales reales ni se usan cookies de analítica.
- Las imágenes remotas de Unsplash pueden fallar; cada tarjeta usa un SVG local de respaldo.

## Limitaciones conocidas

- No hay backend real de autenticación, opiniones ni reservas.
- El mapa y el perfil de elevación son esquemas SVG demostrativos.
- La beta del mapa 3D no se persiste al recargar la página.
- Los formularios simulan el envío; no envían correos.
- Las opiniones añadidas se mantienen en memoria durante la sesión de la SPA.
- La captura `docs/evidencias/pruebas.png` sigue pendiente; existe la salida textual `pruebas.txt`. Ver [EVIDENCIAS.md](EVIDENCIAS.md) §9.8.
- No hay URL publicada ni despliegue verificado. Ver [EVIDENCIAS.md](EVIDENCIAS.md) §9.7.
