# Auditoría de Senderos 2.0

**Fecha de la auditoría:** 3 de diciembre de 2026\
**Autor indicado en el informe:** JulixProg\
**Objeto:** evaluar el estado real del proyecto Senderos frente a la
guía original de la actividad Angular 22.

> Este documento transcribe y organiza el contenido de la auditoría de
> Claude. Se conservan sus hallazgos, estados, cifras, recomendaciones,
> limitaciones y terminología. No se han añadido correcciones técnicas
> externas ni se han cambiado los resultados de la auditoría.

------------------------------------------------------------------------

## 1. Estado general

Senderos compila, pasa sus pruebas y sus páginas principales funcionan,
pero cumple el **62,4 %** de la guía y no está terminado. El conteo
estricto, considerando únicamente los requisitos **CUMPLIDOS**, es
**49,5 %**.

### 1.1 Comprobaciones ejecutadas

Comprobaciones realizadas sobre una copia del proyecto el 3 de diciembre
de 2026:

  -----------------------------------------------------------------------
  Comprobación                        Resultado
  ----------------------------------- -----------------------------------
  Instalación (`npm ci`)              Correcta, 291 paquetes

  Pruebas (`ng test`)                 20 archivos, 64 de 64 pruebas en
                                      verde

  Build (`ng build`)                  Correcto; Initial total: 320,10 kB
                                      (85,76 kB transferidos)

  Entorno                             Node 22.23.5, Angular 22.3.2,
                                      Angular CLI 22.3.0, TypeScript
                                      6.0.3
  -----------------------------------------------------------------------

### 1.2 Conteo de requisitos y cálculo

De **99 requisitos**:

  Estado             Cantidad
  ---------------- ----------
  CUMPLIDO                 48
  PARCIAL                  25
  PENDIENTE                24
  NO VERIFICABLE            2
  **Total**            **99**

El porcentaje de la auditoría se calculó como:

`(requisitos cumplidos + la mitad de los parciales) / 97 verificables`

El porcentaje y los pesos iguales son un criterio de esta auditoría; la
guía no define un porcentaje oficial.

-   Cumplimiento ponderado informado: **62,4 %**.
-   Cumplimiento estricto, contando solo los CUMPLIDOS: **49,5 %**.
-   Solo N01 a N11, sin incluir el reto final: **63,3 %**.

### 1.3 Observaciones importantes

-   Las 64 pruebas en verde no demuestran por sí solas que se cumpla la
    guía. No hay ninguna prueba con `RouterTestingHarness`, y varios de
    los fallos identificados no son detectados por las pruebas
    existentes.
-   `docs/MATRIZ-REQUISITOS.md` no es fiable: utiliza once niveles
    distintos a los de la guía y marca todo como «Cumplido».

------------------------------------------------------------------------

## 2. Resultados por nivel

Ningún nivel está completo. N10 es el más avanzado y N03 el más
atrasado.

  --------------------------------------------------------------------------------------------
  Nivel           Cumplido    Parcial   Pendiente            No   Porcentaje Principal
                                                    verificable              faltante
  ------------- ---------- ---------- ----------- ------------- ------------ -----------------
  N01 Proyecto           3          1           2             0       58,3 % Título con signal
                                                                             y su prueba

  N02 Modelos            3          3           2             0       56,2 % Contadores
                                                                             reales, errores
                                                                             TS documentados

  N03                    4          1           5             0       45,0 % `@switch`,
  Componentes                                                                insignia,
                                                                             reservas

  N04 Servicios          5          1           1             0       78,6 % `@Service` y
                                                                             límite de 3
                                                                             recientes

  N05 Rutas              6          0           3             0       66,7 % `/inicio`,
                                                                             `/acerca`, prueba
                                                                             del menú

  N06                    3          0           3             0       50,0 % Regiones, volver
  Parámetros                                                                 ordenado, prueba

  N07 Hijas y            4          2           3             0       55,6 % Zona admin
  diferida                                                                   

  N08 Guards             3          4           0             0       71,4 % Guards con reglas
                                                                             distintas a la
                                                                             guía

  N09 HTTP y             4          4           2             0       60,0 % Redirección y
  resolvers                                                                  `httpResource`

  N10                    6          3           0             0       83,3 % Contacto sin
  Formularios                                                                `canDeactivate`

  N11 Pruebas y          6          1           2             1       72,2 % Pruebas de
  build                                                                      navegación, tabla
                                                                             de tamaños

  Reto final             1          5           1             1       50,0 % Hija diferida en
  2.0                                                                        el refugio
  --------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 3. Errores críticos y funcionalidades que fallan

La auditoría indica que todos los fallos de la primera tabla se
reprodujeron en Chrome sobre el build de producción. Los fallos de
servidor se simularon con respuestas HTTP 500.

  -----------------------------------------------------------------------------------------------------------------
  Gravedad          Qué ocurre                         Archivo afectado                   Corrección recomendada
  ----------------- ---------------------------------- ---------------------------------- -------------------------
  Crítico           Si `refugios.json` falla, abrir    `resolvers/refugio.resolver.ts`    Usar `catchError` que
                    `/refugios/refugio-canon` termina                                     devuelva un
                    en `/` con la página sin                                              `RedirectCommand` a una
                    contenido.                                                            página con mensaje.

  Crítico           Si `senderos.json` falla, el       `resolvers/sendero.resolver.ts`,   Distinguir un error de
                    detalle dice «Este sendero no      `catalogo.service.ts`              red de un identificador
                    existe».                                                              inexistente.

  Crítico           Tras ese fallo, el catálogo sigue  `catalogo.service.ts`              Poner `peticion$` en
                    vacío aunque vuelva la red, hasta  (`shareReplay` guarda el fallo)    `undefined` al fallar y
                    recargar.                                                             ofrecer «Reintentar».

  Alto              En Contacto se pierde el mensaje   `contacto.ts`, `app.routes.ts`     Implementar `ConCambios`,
                    al cambiar de página, sin aviso.                                      `tieneCambios()` y
                                                                                          `canDeactivate`.

  Alto              `/senderos/volcan` no redirige y   `sendero.resolver.ts`              Devolver un
                    la pestaña dice «Resumen del                                          `RedirectCommand` a la
                    sendero».                                                             página no encontrada.

  Alto              `/senderos/canon-viento/resumen`   `app.routes.ts`                    Crear la ruta de resumen
                    da 404.                                                               y `redirectTo` desde la
                                                                                          ruta vacía.

  Alto              `/admin`, `/inicio`, `/acerca` y   `app.routes.ts`                    Crear las rutas y sus
                    `/regiones/:region` dan 404.                                          páginas.

  Medio             Se acepta una puntuación de 2.5:   `opiniones.ts`                     Validar que el valor sea
                    pinta 2 estrellas llenas y 2                                          entero con `validate()`.
                    vacías.                                                               

  Medio             Se confirma una salida con 2.5     `planear.ts`                       Validar que el valor sea
                    participantes.                                                        entero.

  Medio             El formulario de opinión pierde lo `opiniones.ts`                     Aplicar el guard. La
                    escrito al cambiar de pestaña.                                        auditoría indica que es
                                                                                          una mejora; la guía no lo
                                                                                          exige aquí.

  Medio             A las 20:30 en Bogotá, el selector `planear.ts` (usa `toISOString`,   Calcular la fecha local;
                    de fecha ya no permite elegir hoy. que es UTC)                        revisar también
                                                                                          `opiniones.service.ts`.
  -----------------------------------------------------------------------------------------------------------------

### 3.1 Comportamientos distintos a la guía

-   `/favoritos` exige iniciar sesión; la guía pide tener al menos un
    favorito.
-   `/mapa-3d`, con beta activa, exige además sesión; la guía solo pide
    la beta.
-   La beta se pierde al recargar. La auditoría considera que esto es
    coherente con un signal en memoria, no un error.

### 3.2 Afirmaciones de la documentación que no se sostienen

-   `MATRIZ-REQUISITOS.md` declara que hay `@switch` en las plantillas,
    pero no hay ninguno en `src/`.
-   `NOTAS-VERSION.md` dice que `package.json` declara un rango de Node,
    pero no tiene campo `engines`.
-   La matriz afirma que no hay enlaces rotos ni faltantes; las rutas de
    la guía enumeradas en esta auditoría no existen.

### 3.3 Lo que sí funcionó al probarlo

-   Catálogo con filtro y orden en la URL.
-   Las cinco pestañas.
-   Página 404 propia.
-   `/ayuda`.
-   Login con regreso al destino.
-   Beta con sesión.
-   Validación y envío de contacto.
-   Aviso al salir de Planear.
-   Alta de opinión.
-   Estados de error de refugios y opiniones.
-   Carga diferida de Fotos.

------------------------------------------------------------------------

## 4. Correcciones por prioridad y pasos para cumplir la guía

La auditoría recomienda seguir este orden y terminar cada paso con
`ng test` en verde y un commit.

1.  **Errores que ve el usuario.** Manejo de fallos en los dos resolvers
    y reintento del catálogo. Un resolver es la función que trae datos
    antes de entrar a una ruta.
2.  **Rutas rotas o ausentes.** Resumen, redirección de identificador
    inexistente, inicio, acerca, regiones y admin con `loadChildren`,
    `Panel` y `sesionGuard`.
3.  **Guards según la guía.** Favoritos por cantidad con aviso; quitar
    `sesionGuard` de mapa-3d; `canDeactivate` en Contacto. Un guard
    decide si se puede entrar o salir de una ruta.
4.  **Ejercicios de componentes y modelos (N01 a N04).** Signal
    `titulo`, contadores reales, `Estrellas`, campo opcional, `@switch`,
    `InsigniaDistancia`, reservar con contador, `@empty`, `@Service` y 3
    recientes.
5.  **Datos (N09).** Catálogo y opiniones con `httpResource`;
    `defaultValue` y `hasValue()` en refugios. `httpResource` es una
    petición HTTP que expone carga, error y valor como signals.
6.  **Validaciones y navegación fina.** Enteros, fecha local, enlaces
    relativos, botón «Volver a la lista».
7.  **Reto final.** Pestaña hija diferida en `refugios/:id` y zona de
    guías.
8.  **Pruebas que faltan.** Menú, tarjeta de refugio (`setInput`),
    insignia, opinión, `?orden=distancia`, `/fotos`, beta navegando,
    refugios con error 500 y rutas con `RouterTestingHarness`.
9.  **Evidencias.** Errores TS2322 y TS2741, prueba del nombre de
    archivo erróneo, lazy chunks, comparación antes/después, captura de
    pruebas y URL publicada.
10. **Documentación.** Rehacer la matriz con los niveles reales de la
    guía y marcar cada estado solo tras probarlo.

Lo que pide la guía como actividad en equipo ---explicaciones de 60
segundos, presentación, firmas y XP--- debe hacerse fuera del código y
no se puntuó, salvo la presentación final.

------------------------------------------------------------------------

## 5. Matriz completa de requisitos

Las rutas indicadas son relativas a `src/app`. En la auditoría,
«Probado» significa comprobado en el navegador.

### 5.1 N01 a N04

  ---------------------------------------------------------------------------------------------------------------
  Nivel          Requisito             Estado         Evidencia o fallo           Corrección recomendada
  -------------- --------------------- -------------- --------------------------- -------------------------------
  N01            Proyecto Angular 22   CUMPLIDO       `npm ci` y build correctos  ---
                 standalone que                                                   
                 instala y arranca                                                

  N01            Signal `titulo` en    PENDIENTE      `app.ts` vacío;             `titulo = signal('Senderos')`
                 App y encabezado                     `navbar.html` con texto     
                                                      fijo                        

  N01            Prueba del título     PENDIENTE      `app.spec.ts` no revisa el  Añadir prueba
                                                      título                      

  N01            Pie con signals del   CUMPLIDO       Componentes/footer          ---
                 club y año                                                       

  N01            Pie con estilo y      CUMPLIDO       `footer.spec.ts`; 64/64     ---
                 prueba; 3 o más en                                               
                 verde                                                            

  N01            Capturas de navegador PARCIAL        `docs/evidencias` sin       Capturar `ng test`
                 y pruebas                            captura de pruebas          

  N02            Sendero con           PARCIAL        `modelos/sendero.ts` sin    Añadir `foto?: string`
                 `readonly`, unión y                  opcional                    
                 opcional                                                         

  N02            Datos de senderos     CUMPLIDO       `senderos.json` y modelo    ---
                 tipados                                                          

  N02            Cabecera cuenta       PARCIAL        `inicio.html` con 8 fijo;   Usar `total()`
                 senderos                             catálogo sí calcula         

  N02            Opinion con estrellas PARCIAL        `modelos/opinion.ts` usa    Unión literal `Estrellas`
                 1 a 5                                `number`                    

  N02            Refugio y unión       CUMPLIDO       `modelos/refugio.ts`        ---
                 Servicio                                                         

  N02            Refugios ligados a    CUMPLIDO       6 con `senderoId` válido    ---
                 senderos                                                         

  N02            Cabecera cuenta       PENDIENTE      `inicio.html` con 6 fijo    Usar `refugios().length`
                 refugios                                                         

  N02            Documentar TS2322 y   PENDIENTE      Sin rastro en `docs/`       Provocar, copiar y corregir
                 TS2741                                                           

  N03            Tarjeta de sendero    CUMPLIDO       `tarjeta-sendero.ts`        ---
                 con input y output                                               

  N03            `@switch` con         PENDIENTE      No hay `@switch`            Añadir en
                 `@default never`                                                 `tarjeta-sendero.html`

  N03            `@for` con `track` y  CUMPLIDO       `senderos.html`,            ---
                 estado vacío                         `inicio.html`               

  N03            `InsigniaDistancia`   PENDIENTE      No existe                   Crear componente y prueba
                 con prueba                                                       

  N03            `TarjetaRefugio` con  CUMPLIDO       `tarjeta-refugio.ts`        ---
                 `input.required`                                                 

  N03            output `reservar` y   PENDIENTE      Sin output                  `reservar = output<string>()`
                 botón                                                            

  N03            Inicio cuenta         PENDIENTE      `inicio.ts` sin contador    Signal de reservas
                 reservas                                                         

  N03            Agua, servicios y     PARCIAL        Falta `@empty`              Añadir `@empty`
                 «Sin servicios»                                                  

  N03            Inicio muestra        CUMPLIDO       `inicio.html`               ---
                 refugios                                                         

  N03            Prueba de tarjeta con PENDIENTE      No hay spec                 Crear spec
                 `setInput`                                                       

  N04            Favoritos con estado  CUMPLIDO       `favoritos.service.ts`      ---
                 privado y computed                                               

  N04            Servicio de catálogo  CUMPLIDO       `catalogo.service.ts`       ---

  N04            Recientes: 3 sin      PARCIAL        `MAXIMO = 5`                `MAXIMO = 3`
                 repetir                                                          

  N04            Mochila: estado,      CUMPLIDO       `mochila.service.ts`        ---
                 computed y métodos                                               

  N04            Mochila con           PENDIENTE      Usa `@Injectable`           Cambiar decorador
                 `@Service()`                                                     

  N04            «Te faltan N», Agua y CUMPLIDO       `inicio.html`               ---
                 Linterna                                                         

  N04            Dos pruebas de        CUMPLIDO       `mochila.service.spec.ts`   ---
                 mochila                                                          
  ---------------------------------------------------------------------------------------------------------------

### 5.2 N05 a N08

  ----------------------------------------------------------------------------------------------------
  Nivel          Requisito            Estado         Evidencia o fallo          Corrección recomendada
  -------------- -------------------- -------------- -------------------------- ----------------------
  N05            Rutas con título y   CUMPLIDO       `app.routes.ts`,           ---
                 menú activo                         `navbar.html`              

  N05            Comodín 404 al final CUMPLIDO       Probado `/xyz`             ---

  N05            `/inicio` redirige a PENDIENTE      Probado: 404               `redirectTo` con
                 la portada                                                     `pathMatch: 'full'`

  N05            Página `/acerca`     PENDIENTE      Probado: 404               Crear página y enlace

  N05            Guía con 3 consejos  CUMPLIDO       `paginas/guia-seguridad`   ---

  N05            `/ayuda` redirige a  CUMPLIDO       Probado                    ---
                 guía                                                           

  N05            Enlace a guía en el  CUMPLIDO       `navbar.html`              ---
                 menú                                                           

  N05            404 con URL y enlace CUMPLIDO       `no-encontrada.html`       ---
                 a guía                                                         

  N05            Prueba del menú      PENDIENTE      Sin `navbar.spec.ts`       Crear prueba

  N06            `senderos/:id` con   CUMPLIDO       `app.config.ts`; probado   ---
                 input binding                                                  

  N06            Filtro `?dificultad` CUMPLIDO       Probado                    ---

  N06            `regiones/:region`   PENDIENTE      Probado: 404               Crear `PorRegion`

  N06            Orden en URL         CUMPLIDO       Probado; copia antes de    ---
                 conservando filtro                  ordenar                    

  N06            «Volver a la lista»  PENDIENTE      Solo hay migas de pan      Añadir botón
                 con                                                            
                 `router.navigate`                                              

  N06            Prueba de            PENDIENTE      Sin `RouterTestingHarness` Escribirla
                 `?orden=distancia`                                             

  N07            Pestañas hijas y     PARCIAL        `/resumen` da 404          Redirigir a resumen
                 resumen por defecto                                            

  N07            Opiniones diferida   CUMPLIDO       Chunk opiniones            ---

  N07            Admin con            PENDIENTE      Probado: 404               Crear
                 `loadChildren` y                                               `admin.routes.ts`
                 Panel                                                          

  N07            Mapa diferida        CUMPLIDO       Chunk mapa; probado        ---

  N07            Fotos diferida con   CUMPLIDO       Chunk fotos, 1,57 kB       ---
                 export default                                                 

  N07            Galería con texto    CUMPLIDO       `fotos.html`               ---
                 alternativo                                                    

  N07            Enlaces relativos    PARCIAL        Rutas absolutas en         `routerLink` relativo
                                                     `detalle-sendero.html`     

  N07            Comparar fotos con   PENDIENTE      No documentado             Anotar
                 opiniones                                                      `ng build --verbose`

  N07            Prueba de `/fotos`   PENDIENTE      Sin prueba                 Usar Harness

  N08            `sesionGuard` con    CUMPLIDO       `sesion.guard.ts`          ---
                 `UrlTree`                                                      

  N08            Login regresa al     CUMPLIDO       Probado desde `/favoritos` ---
                 destino                                                        

  N08            Favoritos solo con   PARCIAL        Exige sesión               Comprobar `total()`
                 alguno, con aviso                                              

  N08            Config beta y        CUMPLIDO       `beta.guard.ts`            ---
                 `betaGuard`                                                    
                 `canMatch`                                                     

  N08            Sin beta 404; con    PARCIAL        Con beta pide sesión       Quitar `sesionGuard`
                 beta, página                                                   

  N08            Dos pruebas          PARCIAL        Solo prueban la función    Usar Harness
                 navegando                                                      

  N08            Explicar `canMatch`  PARCIAL        No compara ambos           Escribirlo en bitácora
                 frente a                                                       
                 `canActivate`                                                  
  ----------------------------------------------------------------------------------------------------

### 5.3 N09 a N11 y reto final

  ---------------------------------------------------------------------------------------------
  Nivel          Requisito         Estado         Evidencia o fallo         Corrección
                                                                            recomendada
  -------------- ----------------- -------------- ------------------------- -------------------
  N09            Catálogo con      PARCIAL        Usa `HttpClient`          Migrar
                 `httpResource`                                             

  N09            Cargando, error y CUMPLIDO       Probado error 500         ---
                 datos                                                      

  N09            Resolver entrega  CUMPLIDO       `sendero.resolver.ts`     ---
                 el sendero                                                 

  N09            ID inexistente    PENDIENTE      No redirige               `RedirectCommand`
                 redirige                                                   

  N09            Opiniones HTTP    PARCIAL        Un solo JSON con          `httpResource` por
                 según sendero                    `HttpClient`              id

  N09            `refugios.json`   CUMPLIDO       `public/datos`            ---

  N09            `defaultValue` y  PARCIAL        `value() ?? []`           Lectura segura
                 `hasValue()`                                               

  N09            Refugios en       CUMPLIDO       Probado error 500         ---
                 Resumen con                                                
                 estados                                                    

  N09            Pruebas de éxito  PARCIAL        Falta el caso 500         `flush` con 500
                 y error 500                                                

  N09            Probar nombre de  PENDIENTE      No documentado            Registrar resultado
                 archivo erróneo                                            

  N10            Planear con       PARCIAL        Acepta 2.5                Validar entero
                 validaciones                                               

  N10            `canDeactivate`   CUMPLIDO       Probado                   ---
                 en Planear                                                 

  N10            Formulario de     PARCIAL        Sin prueba; acepta 2.5    Probar y validar
                 opinión con                                                
                 prueba                                                     

  N10            Contacto con      CUMPLIDO       `contacto.ts`             ---
                 modelo y `form()`                                          

  N10            Obligatorios,     CUMPLIDO       `contacto.ts`             ---
                 correo, 20 a 500                                           

  N10            Errores y mensaje CUMPLIDO       Probado                   ---
                 de éxito                                                   

  N10            Guard genérico en PARCIAL        Falta en Contacto         Aplicarlo
                 Planear y                                                  
                 Contacto                                                   

  N10            Prueba de         CUMPLIDO       `contacto.spec.ts`        ---
                 formulario                                                 
                 inválido                                                   

  N10            Prueba del guard  CUMPLIDO       `cambios.guard.spec.ts`   ---
                 con spy                                                    

  N11            Pruebas en verde  CUMPLIDO       64/64                     ---

  N11            Pruebas de rutas  PENDIENTE      `app.routes.spec.ts` solo Harness y HTTP
                 navegando                        lee el arreglo            simulado

  N11            Planear diferida  CUMPLIDO       Chunk planear             ---

  N11            Pruebas de beta y CUMPLIDO       Specs en verde            ---
                 contacto                                                   

  N11            Initial total,    PARCIAL        Solo Initial total        Copiar la lista
                 lazy chunks y el                                           
                 mayor                                                      

  N11            Comparación antes PENDIENTE      No existe                 Medir o justificar
                 y después                                                  

  N11            Respaldo SPA y    CUMPLIDO       Probado en servidor local ---
                 enlace directo                                             

  N11            404 propia        CUMPLIDO       Probado                   ---

  N11            Notas de versión  CUMPLIDO       `NOTAS-VERSION.md`, con   Corregir lo de Node
                                                  un dato falso             

  N11            Publicación en    NO VERIFICABLE Hay configuración, no URL Anotar la URL
                 internet                                                   

  Final          Refugio tipado en CUMPLIDO       Modelo y JSON             ---
                 JSON                                                       

  Final          Tarjeta y         PARCIAL        Sin `hasValue()` en la    Ver N09
                 `httpResource`                   lista                     
                 seguro                                                     

  Final          `/refugios` y     PARCIAL        Falla ante error 500      `catchError`
                 detalle con                                                
                 resolver                                                   

  Final          Hija diferida en  PENDIENTE      Sin `children`            Añadirla
                 el refugio                                                 

  Final          Zona de guías y   PARCIAL        Sin zona de guías         Crear admin
                 beta `canMatch`                                            

  Final          Formulario con    PARCIAL        Contacto sin guard        Ver N10
                 `canDeactivate`                                            

  Final          Pruebas, tabla de PARCIAL        Sin tabla comparativa     Ver N11
                 build y respaldo                                           

  Final          Presentación de 5 NO VERIFICABLE Sin evidencia             Prepararla
                 minutos                                                    
  ---------------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 6. Método y límites de la auditoría

La auditoría declara las siguientes condiciones y limitaciones:

-   Se trabajó sobre copias; no se modificaron los archivos entregados.
-   La guía se leyó desde el texto extraído del PDF. Se revisaron mapa
    de rutas, códigos de ejemplo, ejercicios resueltos, retos y reto
    final; las figuras no se pudieron ver.
-   Las imágenes remotas de Unsplash se bloquearon en las pruebas: su
    carga queda **NO VERIFICADA**.
-   No se auditaron diseño visual, adaptación a móvil, accesibilidad con
    lector de pantalla, seguridad ni otros navegadores.
-   No se ejecutó `ng serve`; el navegador usó el build de producción
    con un servidor local propio.
-   No se probó ningún despliegue en Vercel o Netlify.
-   La autenticación es solo del lado del cliente, y el proyecto lo
    declara.

------------------------------------------------------------------------

## 7. Consideración para el trabajo posterior

Este informe representa el resultado de la auditoría realizada sobre la
copia del proyecto examinada el 3 de diciembre de 2026. Antes de
corregir cualquier hallazgo, se debe contrastar con el estado actual de
los archivos del proyecto. Los estados CUMPLIDO, PARCIAL, PENDIENTE y NO
VERIFICABLE pertenecen a esa auditoría y no deben cambiarse sin una
nueva comprobación.

**Fin de la auditoría transcrita.**
