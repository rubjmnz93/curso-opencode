---
fecha: "2026-12-02"
num_issue: "1"
titulo: "Hacer accesible el formulario de creación/edición de platos"
tipo: "feature"
estado: "completado"
---

# Hacer accesible el formulario de creación/edición de platos

## Objetivo

Que cualquier persona pueda crear o editar un plato en `web-admin` utilizando únicamente el teclado, con etiquetas y errores accesibles, orden de foco lógico, foco visible y controles conformes a WCAG 2.2 AA. Debe quedar una demostración en vídeo del flujo completo.

## Alcance

### Incluye

- Semántica, etiquetas, validación y navegación por teclado del formulario de platos.
- Creación y edición en las rutas existentes.
- Adición y eliminación de ingredientes sin perder el foco.
- Mensajes accesibles para validación, cambios de ingredientes y errores del servidor.
- Contraste, foco visible y tamaño mínimo de los controles del formulario.
- Pruebas Playwright, incluidas comprobaciones automáticas con axe-core.
- Vídeo `.webm` del flujo de creación realizado solo con teclado.

### No incluye

- Cambios en la API, sus modelos o validaciones.
- Modificaciones en otros formularios o frontends.
- Una auditoría de accesibilidad completa del shell o de `web-admin`.
- Refactorización de stores, servicios o arquitectura.
- Cambios en las reglas de negocio de platos.
- Ejecución automática de `seed` ni modificación de la base SQLite local.

## Contexto inicial

### Estado actual

`dish-form.component.html` utiliza `div` con clases como `fake-label`, `fake-title`, `btn` y `chip-remove`. Añadir, eliminar y guardar dependen de `(click)`, por lo que esas acciones no son accesibles mediante teclado.

No existe un elemento `<form>` ni asociación entre etiquetas y controles. Los botones de iconos carecen de nombre accesible. Guardar un formulario vacío no muestra errores de cliente: `onSubmit()` envía directamente el DTO.

`addIngredient()` rechaza silenciosamente datos ausentes, cantidades no positivas y duplicados. Al eliminar un ingrediente, el control enfocado desaparece sin una recuperación explícita del foco.

El CSS global elimina el contorno de los botones. Además:

- El borde de los controles tiene aproximadamente **1,25:1** de contraste frente a la tarjeta.
- Los placeholders tienen aproximadamente **2,64:1**.
- El icono para eliminar ingredientes tiene aproximadamente **2,45:1** y un objetivo inferior a 24×24 píxeles.
- El texto rojo de las alertas queda aproximadamente en **4,48:1** sobre su fondo.

### Arquitectura y flujo relevante

`DishFormComponent` cubre tanto `/restaurants/:restaurantId/dishes/new` como `/restaurants/:restaurantId/dishes/:id/edit`.

- `ngOnInit()` obtiene restaurante e identificador y carga ingredientes.
- `loadDish()` rellena el formulario durante la edición.
- `addIngredient()` y `removeIngredient()` mantienen `form.ingredients`.
- `onSubmit()` invoca `DishStore.create()` o `DishStore.update()`.
- `DishStore` delega en `DishService`, que realiza las peticiones HTTP y después navega al listado.

La API exige nombre no vacío, precio mayor que cero y cantidades de ingredientes positivas. La validación de cliente debe reflejar esas reglas sin sustituir la validación del servidor.

### Archivos y símbolos de referencia

- `packages/web-admin/src/app/features/dishes/pages/dish-form/dish-form.component.ts` — `DishFormComponent`, validación, foco y envío.
- `packages/web-admin/src/app/features/dishes/pages/dish-form/dish-form.component.html` — estructura, etiquetas, errores y controles.
- `packages/web-admin/src/app/features/dishes/pages/dish-form/dish-form.component.css` — foco, contraste, objetivos y disposición.
- `packages/web-admin/src/app/features/dishes/dishes.routes.ts` — rutas de creación y edición.
- `packages/web-admin/src/app/features/dishes/store/dish.store.ts` — persistencia que debe conservarse.
- `packages/web-admin/src/app/features/ingredients/pages/ingredient-form/ingredient-form.component.html` — patrón local de `<form>`, `<label>` y `ngSubmit`.
- `packages/api/src/services/dish.service.ts` — reglas de nombre y precio.
- `packages/api/src/models/dish.model.ts` — validación de cantidades.
- No existen actualmente tests de frontend, configuración de Playwright ni dependencias de axe-core.

### Restricciones y riesgos

- Mantener Angular standalone, template-driven forms y `DishStore`.
- Limitar los estilos al componente para no alterar los otros frontends.
- Angular debe actualizar el DOM antes de mover el foco al primer error o tras eliminar un ingrediente.
- Las pruebas deben comprobar que una validación fallida no genera peticiones POST o PUT.
- Los delays lentos se limitarán al test de demostración, no a toda la suite.
- El seed no es idempotente; las pruebas usarán respuestas HTTP deterministas y no tocarán SQLite.

### Comandos y validación existentes

- `npm run build -w @resttek/web-admin` — TypeScript y plantillas estrictas.
- `npm test` — regresión de los tests existentes de la API.
- `npm run dev:admin` — servidor de desarrollo en el puerto 4200.

## Tareas

- [x] **T01 — Preparar Playwright y datos HTTP deterministas** (5-10 min)
  - **Código:** Añadir `@playwright/test` y `@axe-core/playwright` en `packages/web-admin/package.json` y `package-lock.json`; crear `playwright.config.ts`, scripts locales de instalación/ejecución y exclusiones en `.gitignore`. Crear `e2e/fixtures/dish-form.fixture.ts` con autenticación inicial, restaurante, ingredientes y platos simulados.
  - **Test:** Crear `e2e/dish-form.accessibility.spec.ts` con una prueba de carga de creación y edición que compruebe la URL y los ingredientes disponibles.
  - **Comprobación:** `npm run playwright:install -w @resttek/web-admin && npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.accessibility.spec.ts --grep "carga"`

- [x] **T02 — Sustituir controles simulados por HTML semántico** (5-10 min)
  - **Código:** En `dish-form.component.html`, incorporar `<h1>`, `<form novalidate (ngSubmit)>`, etiquetas `for/id`, `fieldset/legend`, lista de ingredientes y elementos `button`/`a` nativos. Añadir nombres accesibles a volver, añadir y eliminar, y conservar el orden visual actual.
  - **Test:** Ampliar `dish-form.accessibility.spec.ts` para localizar todos los campos y acciones mediante `getByRole`/`getByLabel`, tanto en creación como en edición.
  - **Comprobación:** `npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.accessibility.spec.ts --grep "semántica" && npm run build -w @resttek/web-admin`

- [x] **T03 — Mostrar errores asociados y enfocar el primer campo inválido** (5-10 min)
  - **Código:** En `DishFormComponent.onSubmit()` y la plantilla, integrar `NgForm`, validar nombre obligatorio y precio positivo, marcar controles como tocados y enfocar el primer inválido. Añadir mensajes en español con `aria-invalid`, `aria-describedby` y una alerta anunciable; impedir el envío HTTP inválido.
  - **Test:** Crear `e2e/dish-form.keyboard.spec.ts` para guardar vacío mediante Enter, verificar ambos errores, foco en nombre, ausencia de POST y corrección posterior. Cubrir también precio cero y negativo.
  - **Comprobación:** `npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.keyboard.spec.ts --grep "validación" && npm run build -w @resttek/web-admin`

- [x] **T04 — Hacer accesible la gestión de ingredientes** (5-10 min)
  - **Código:** Actualizar `addIngredient()` y `removeIngredient()` para exponer mensajes de éxito/error, gestionar ingredientes ausentes, duplicados y cantidades inválidas, y devolver el foco al selector tras eliminar. Añadir una región `aria-live` y descripciones accesibles en la plantilla.
  - **Test:** En `dish-form.keyboard.spec.ts`, añadir y eliminar con Tab, Shift+Tab, flechas y Enter; comprobar mensajes, orden de foco, foco posterior al borrado y contenido de `form.ingredients` mediante las peticiones o el estado visible.
  - **Comprobación:** `npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.keyboard.spec.ts --grep "ingredientes"`

- [x] **T05 — Corregir foco visible, contraste y tamaño de objetivos** (5-10 min)
  - **Código:** En `dish-form.component.css`, definir `:focus-visible` para campos, enlaces y botones, mantener el foco dentro del área visible, elevar los objetivos de iconos a al menos 24×24 píxeles y corregir colores de bordes, placeholders, iconos y alertas sin cambiar estilos globales.
  - **Test:** Ampliar `dish-form.accessibility.spec.ts` con axe-core para estados nuevo, edición, errores e ingredientes; añadir comprobaciones de estilo de foco y dimensiones de todos los controles interactivos.
  - **Comprobación:** `npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.accessibility.spec.ts --grep "WCAG|foco|objetivos"`

- [x] **T06 — Verificar creación, edición y errores del servidor por teclado** (5-10 min)
  - **Código:** Completar en el componente el bloqueo de envíos duplicados durante `loading()` y la presentación accesible del error remoto, conservando los DTO y navegación existentes.
  - **Test:** En `dish-form.keyboard.spec.ts`, crear y actualizar mediante Enter, verificar método y cuerpo HTTP, navegación al listado y plato resultante. Simular un error 400 y comprobar su anuncio sin salir del formulario.
  - **Comprobación:** `npm run test:e2e -w @resttek/web-admin -- e2e/dish-form.keyboard.spec.ts --grep "crear|editar|servidor" && npm run build -w @resttek/web-admin`

- [x] **T07 — Generar y documentar el vídeo de demostración** (5-10 min)
  - **Código:** Crear `e2e/dish-form.video.spec.ts` con vídeo activado, viewport 1280×720, `slowMo` y pausas visibles entre acciones. Añadir `test:e2e:video` en `package.json` y documentar ejecución y ubicación del `.webm` en `packages/web-admin/README.md`.
  - **Test:** La demostración usará exclusivamente teclas para interactuar: guardará vacío, mostrará errores, rellenará los campos, añadirá un ingrediente, lo eliminará y creará el plato, terminando con el plato visible en el listado. No utilizará `click()`, `fill()` ni `selectOption()`.
  - **Comprobación:** `npm run test:e2e:video -w @resttek/web-admin` y conservación del archivo `packages/web-admin/test-results/**/video.webm`.

## Criterios de aceptación

- [x] Creación y edición pueden completarse solo con teclado, sin trampas y con Tab/Shift+Tab en orden lógico.
- [x] Todos los controles tienen nombre y función accesibles, foco visible, foco no oculto y objetivo mínimo de 24×24 píxeles o una separación equivalente.
- [x] Textos, placeholders, errores, bordes e iconos cumplen los contrastes WCAG AA aplicables: 4,5:1 para texto normal y 3:1 para componentes no textuales.
- [x] Guardar vacío muestra errores identificables y asociados a sus campos, anuncia el problema, enfoca el primer campo inválido y no realiza la petición.
- [x] Los ingredientes pueden añadirse y eliminarse con teclado; las acciones se anuncian y el foco nunca se pierde al desaparecer un botón.
- [x] Las operaciones válidas mantienen los DTO y la navegación actuales; los errores del servidor se anuncian y no provocan pérdida de datos.
- [x] axe-core no detecta infracciones A/AA en `app-dish-form` para creación, edición, errores de validación e ingredientes añadidos.
- [x] Existe un vídeo `.webm` generado por Playwright, con pausas visibles, que muestra errores al guardar vacío, alta y eliminación de un ingrediente y creación final del plato.
- [x] Pasan `npm run test:e2e -w @resttek/web-admin`, `npm run build -w @resttek/web-admin` y `npm test`.

## Dudas abiertas y decisiones

### Dudas abiertas

- Ninguna.

### Decisiones tomadas por el agente

- **Decisión:** Utilizar Playwright y axe-core como infraestructura de pruebas del frontend.
  - **Motivo:** No existe actualmente ningún runner de tests en `web-admin`.
  - **Impacto:** Se añaden dependencias y archivos E2E únicamente a este workspace.

- **Decisión:** Simular las respuestas HTTP en Playwright.
  - **Motivo:** Hace el vídeo repetible y evita ejecutar un seed no idempotente o alterar SQLite.
  - **Impacto:** Se comprueban las peticiones y el comportamiento del frontend; no es un test de integración con la API real.

- **Decisión:** Mantener los estilos dentro de `dish-form.component.css`.
  - **Motivo:** Evitar cambios visuales en otras páginas y frontends.
  - **Impacto:** La conformidad declarada se limita al formulario, no a toda la aplicación.

- **Decisión:** Guardar el vídeo como artefacto de Playwright en `test-results`.
  - **Motivo:** Playwright conserva automáticamente el vídeo de la ejecución satisfactoria.
  - **Impacto:** El archivo podrá adjuntarse a la issue o PR sin incorporar binarios generados al código fuente.
