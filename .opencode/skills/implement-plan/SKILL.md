---
name: implement-plan
description: Implementa un plan existente en una rama propia, tarea a tarea con TDD estricto, actualizando el plan y creando un commit por tarea. Úsala cuando el usuario pida ejecutar o implementar un plan.
---

# Implementar un plan

Ejecuta el plan indicado por el usuario sin replantearlo ni ampliar su alcance. No te limites a describir la implementación: modifica el código, ejecuta las pruebas y realiza los commits solicitados.

## Entrada y preparación

1. Obtén la ruta del plan de la petición. Si no se ha indicado o hay varias interpretaciones posibles, pregúntala antes de hacer cambios.
2. Lee el plan completo y los `AGENTS.md` aplicables. Comprueba que el plan contiene tareas y criterios de aceptación con checkboxes. Si faltan, están mal definidos o hay dudas bloqueantes, detente y pide aclaración.
3. No cambies el objetivo, las tareas ni los criterios de aceptación. Durante la implementación solo puedes marcar checkboxes y actualizar el estado del plan; cualquier otra modificación del plan requiere aprobación del usuario.
4. Inspecciona el estado del repositorio. Conserva los cambios existentes y no uses `reset`, `clean` ni `stash` para descartarlos u ocultarlos. Si hay cambios ajenos al plan que puedan resultar afectados, detente y consulta.
5. Solicita las confirmaciones exigidas antes de cada mutación de Git. Una confirmación no autoriza automáticamente las siguientes. No hagas `push`.

## Creación de la rama

1. Deriva el nombre de la rama del nombre de archivo del plan: elimina la extensión `.md` y el prefijo de fecha `YYYY-MM-DD-`. Por ejemplo:

   ```text
   plans/2026-11-26-0001-login-registro-jwt.md
   → 0001-login-registro-jwt
   ```

   No añadas prefijos como `feature/`. Si el nombre no contiene la fecha esperada o el resultado está vacío, pide aclaración.
2. Comprueba que la rama de implementación no existe. Si ya existe, no la reutilices ni la sobrescribas sin indicación expresa del usuario.
3. Comprueba si existe la rama local `development`:
   - Si existe, úsala como base.
   - Si no existe, crea `development` a partir de la rama local `main`; si no existe `main`, usa `master`. Si no existe ninguna, detente e informa al usuario.
4. Crea la rama de implementación desde `development` y cámbiate a ella. No actualices las ramas base mediante `pull`, `fetch`, `merge` o `rebase` salvo que el usuario lo pida.
5. Comprueba que el plan sigue disponible y que te encuentras en la rama correcta antes de escribir código.

## Ciclo obligatorio por tarea

Trabaja únicamente en la primera tarea pendiente y termina su ciclo antes de empezar la siguiente. No agrupes tareas en un mismo commit. Para cada tarea ejecuta el ciclo completo de TDD.

### 4. PLAN Y COMMIT

1. Cuando el código y las pruebas de la tarea estén completos y todas sus comprobaciones pasen, cambia en el plan el checkbox de la tarea de `[ ]` a `[x]`. Marca igualmente los criterios de aceptación ya verificados.
2. Revisa el diff y prepara únicamente los archivos de la tarea: implementación, pruebas, archivos auxiliares previstos por la tarea y el plan actualizado. No incluyas cambios ajenos.
3. Ejecuta las comprobaciones de calidad del diff que exija el repositorio.
4. Crea un commit que contenga conjuntamente el código, los tests y la actualización del plan. Usa Conventional Commits 1.0.0 y sigue las reglas del proyecto; propone el mensaje y espera aprobación explícita cuando sea requerido. Si se ejecuta el comando `/commit` salta la validación de usuario, acepta la propuesta de commit.
5. No des la tarea por terminada hasta que el commit se haya creado correctamente. Si una comprobación falla o el commit no se realiza, deja la tarea pendiente y explica el bloqueo.

## Cierre y criterios de aceptación

1. Antes del commit de la última tarea, ejecuta la validación completa prevista en el plan y comprueba todos los criterios de aceptación restantes.
2. La implementación no está terminada mientras quede una tarea o un criterio de aceptación sin marcar. No marques criterios de forma anticipada ni los reescribas para darlos por cumplidos.
3. Si falta comportamiento para cumplir un criterio, impleméntalo mediante el mismo ciclo RED → GREEN → REFACTOR y confirma el cambio junto con sus pruebas y el plan.
4. Cuando todo esté verificado, marca todas las tareas y criterios como `[x]` y actualiza el estado del plan a `completado`, incluyendo estos cambios en el commit correspondiente.
5. Comprueba al final que la rama es la correcta, revisa la lista de commits creados y deja constancia de cualquier cambio que no pertenezca al plan sin incluirlo ni borrarlo.

Devuelve al usuario un resumen breve con: rama creada, funcionalidad implementada, pruebas y comandos ejecutados, commits realizados y confirmación de que todas las tareas y criterios de aceptación quedaron marcados. Si algo impide terminar, informa con precisión del bloqueo y del trabajo que queda pendiente.
