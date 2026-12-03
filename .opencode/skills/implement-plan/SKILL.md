---
name: implement-plan
description: Implementa el plan publicado como comentario de una issue de GitHub (buscado con GitHub CLI, gh), en una rama propia, tarea a tarea con TDD estricto, actualizando el plan en la issue y creando un commit por tarea. Al terminar deja abierta una pull request lista para revisar. Si la issue no tiene plan, no implementa nada. Úsala cuando el usuario pida ejecutar o implementar un plan.
---

# Implementar un plan

Ejecuta el plan publicado como comentario en una issue de GitHub, sin replantearlo ni ampliar su alcance. No te limites a describir la implementación: modifica el código, ejecuta las pruebas y realiza los commits solicitados. Al terminar, abre una pull request lista para revisar.

## Entrada y localización del plan con GitHub CLI

1. Comprueba que `gh` está disponible y autenticado con `gh auth status`. Si falla, informa al usuario y detente.
2. Obtén de la petición el número de issue. Si solo se da una descripción, búscala:

   ```bash
   gh issue list --state open --search "<términos relevantes>" --limit 10 --json number,title
   ```

   Con varias coincidencias plausibles, pide confirmación. Si no hay ninguna, pregunta al usuario.
3. Lee la issue y busca el plan entre sus comentarios:

   ```bash
   gh issue view <num> --comments
   ```

   El plan es el comentario que sigue la estructura de la skill `plan-feature`: metadatos (fecha, `num_issue`, título, tipo, estado), objetivo, alcance, contexto inicial, tareas con checkbox y criterios de aceptación con checkbox.
4. Si la issue no tiene ningún comentario con plan, **informa al usuario de que no existe plan para esa issue y detente sin implementar nada**: no modifiques código, no crees ramas ni commits, y no improvises un plan. Sugiere ejecutar la skill `plan-feature` para generarlo primero.
5. Si hay varios comentarios con plan, usa el más reciente y confírmalo con el usuario. Si el plan está en estado `completado`, pregunta antes de continuar.
6. Guarda una copia local del cuerpo del plan (por ejemplo, en `/tmp/opencode/plan-<num_issue>.md`) para poder actualizarlo y reeditarlo con `--edit-last` en cada tarea.
7. Lee los `AGENTS.md` aplicables. Comprueba que el plan contiene tareas y criterios de aceptación con checkboxes. Si faltan, están mal definidos o hay dudas bloqueantes, detente y pide aclaración.
8. No cambies el objetivo, las tareas ni los criterios de aceptación. Durante la implementación solo puedes marcar checkboxes y actualizar el estado del plan; cualquier otra modificación del plan requiere aprobación del usuario.
9. Inspecciona el estado del repositorio. Conserva los cambios existentes y no uses `reset`, `clean` ni `stash` para descartarlos u ocultarlos. Si hay cambios ajenos al plan que puedan resultar afectados, detente y consulta.
10. Solicita las confirmaciones exigidas antes de cada mutación de Git. Una confirmación no autoriza automáticamente las siguientes.

## Creación de la rama

1. Deriva el nombre de la rama de la issue localizada: número de issue sin `#` más el título convertido a slug ASCII en minúsculas, separado por guiones y sin artículos innecesarios. Por ejemplo:

   ```text
   issue #123 «Login y registro con JWT» → 123-login-registro-jwt
   ```

   No añadas prefijos como `feature/`. Si el título no permite un slug razonable, pide aclaración.
2. Comprueba que la rama de implementación no existe. Si ya existe, no la reutilices ni la sobrescribas sin indicación expresa del usuario.
3. Comprueba si existe la rama `development` (local o en el remoto `origin`):
   - Si existe, úsala como base.
   - Si no existe, crea `development` a partir de la rama local `main`; si no existe `main`, usa `master`. Si no existe ninguna, detente e informa al usuario.
4. Crea la rama de implementación desde `development` y cámbiate a ella. No actualices las ramas base mediante `pull`, `fetch`, `merge` o `rebase` salvo que el usuario lo pida.
5. Comprueba que la copia local del plan sigue disponible y que te encuentras en la rama correcta antes de escribir código.

## Ciclo obligatorio por tarea

Trabaja únicamente en la primera tarea pendiente y termina su ciclo antes de empezar la siguiente. No agrupes tareas en un mismo commit. Para cada tarea ejecuta el ciclo completo de TDD.

### 4. PLAN, ISSUE Y COMMIT

1. Cuando el código y las pruebas de la tarea estén completos y todas sus comprobaciones pasen, cambia en la copia local del plan el checkbox de la tarea de `[ ]` a `[x]`. Marca igualmente los criterios de aceptación ya verificados.
2. Actualiza el comentario del plan en la issue para reflejar los checkboxes marcados:

   ```bash
   gh issue comment <num> --edit-last --body-file /tmp/opencode/plan-<num_issue>.md
   ```

   Antes de cada edición, verifica que el comentario a editar (`--edit-last` edita el último) es realmente el plan; si se ha publicado otro comentario después del plan, avisa al usuario y pide cómo proceder en lugar de editar el comentario equivocado.
3. Revisa el diff y prepara únicamente los archivos de la tarea: implementación, pruebas y archivos auxiliares previstos por la tarea. No incluyas cambios ajenos.
4. Ejecuta las comprobaciones de calidad del diff que exija el repositorio.
5. Crea un commit que contenga conjuntamente el código y los tests. Usa Conventional Commits 1.0.0 y sigue las reglas del proyecto; propone el mensaje y espera aprobación explícita cuando sea requerido. Si se ejecuta el comando `/commit` salta la validación de usuario, acepta la propuesta de commit.
6. No des la tarea por terminada hasta que el commit se haya creado y el comentario del plan en la issue quede actualizado. Si una comprobación falla, el commit no se realiza o la edición falla, deja la tarea pendiente y explica el bloqueo.

## Cierre y criterios de aceptación

1. Antes del commit de la última tarea, ejecuta la validación completa prevista en el plan y comprueba todos los criterios de aceptación restantes.
2. La implementación no está terminada mientras quede una tarea o un criterio de aceptación sin marcar. No marques criterios de forma anticipada ni los reescribas para darlos por cumplidos.
3. Si falta comportamiento para cumplir un criterio, impleméntalo mediante el mismo ciclo RED → GREEN → REFACTOR y confirma el cambio junto con sus pruebas.
4. Cuando todo esté verificado, marca todas las tareas y criterios como `[x]` y actualiza el estado del plan a `completado` en la copia local; sincroniza el comentario de la issue con `gh issue comment <num> --edit-last --body-file`.
5. Comprueba que la rama es la correcta, revisa la lista de commits creados y deja constancia de cualquier cambio que no pertenezca al plan sin incluirlo ni borrarlo.

## Pull request lista para revisar

1. Pide confirmación al usuario para hacer `push` de la rama de implementación a `origin`:

   ```bash
   git push -u origin <rama>
   ```

   No fuerces el push (`--force`) bajo ninguna circunstancia.
2. Crea la pull request con base `development`, dirigida a revisión (no la marques como draft, salvo indicación expresa):

   ```bash
   gh pr create --base development --title "<Conventional Commit breve>" --body-file /tmp/opencode/pr-<num_issue>.md
   ```

3. En el cuerpo de la PR incluye: un resumen del plan implementado, la lista de tareas y criterios de aceptación verificados, los comandos de validación ejecutados y una referencia que cierre la issue, por ejemplo `Closes #<num_issue>`.
4. No hagas `merge`, no apruebes ni revises tu propia PR: solo déjala abierta y lista para revisar.
5. Si el push o la creación de la PR fallan, informa con precisión del bloqueo; la implementación y los commits locales siguen siendo válidos.

Devuelve al usuario un resumen breve con: issue y plan utilizados, rama creada, funcionalidad implementada, pruebas y comandos ejecutados, commits realizados, confirmación de que todas las tareas y criterios de aceptación quedaron marcados en la issue, y la URL de la pull request lista para revisar. Si algo impide terminar, informa con precisión del bloqueo y del trabajo que queda pendiente.
