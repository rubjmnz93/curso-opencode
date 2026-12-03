---
name: plan-feature
description: . Crea únicamente un plan de implementación y lo publica como comentario de la issue de GitHub correspondiente, buscada con GitHub CLI (gh). Úsala cuando haya que planificar una tarea o la resolución de un bug.
---

# Planificar una funcionalidad o un bug

Crea únicamente un plan de implementación y lo publica como comentario en la issue de GitHub correspondiente. No modifiques código de producción ni tests durante esta skill.

## Entrada necesaria

Obtén de la petición el número de issue, su título o una descripción de la funcionalidad o del bug.

### Localizar la issue con GitHub CLI

1. Comprueba que `gh` está disponible y autenticado con `gh auth status`. Si falla, informa al usuario y detente: no continúes sin GitHub CLI.
2. Si la petición indica un número de issue, verifícalo directamente:

   ```bash
   gh issue view <num> --json number,title,body,state,labels
   ```

3. Si no hay número pero sí una descripción, busca en el repositorio:

   ```bash
   gh issue list --state open --search "<términos relevantes>" --limit 10 --json number,title
   ```

4. Si hay una única coincidencia clara, úsala. Si hay varias plausibles, muestra las candidatas y pide al usuario que confirme cuál es. Si no hay ninguna, pregunta al usuario: no inventes ni selecciones una issue a ciegas.
5. Si falta información que cambie materialmente el alcance o la solución, pregunta antes de cerrar el plan. Las dudas menores no bloqueantes se registran al final del plan.

## Investigación

1. Lee el cuerpo y los comentarios de la issue (`gh issue view <num> --comments`), los `AGENTS.md` aplicables, la documentación relevante y la plantilla `assets/template.md` situada junto a este `SKILL.md`.
2. Inspecciona el código y los tests necesarios para comprender el estado actual, el flujo afectado, las convenciones y los puntos de integración.
3. Para un bug, distingue hechos comprobados de hipótesis e identifica la causa raíz cuando el código lo permita. Incluye una prueba de regresión en las tareas.
4. Para una funcionalidad, localiza implementaciones y pruebas análogas que deban seguirse como patrón.
5. Delimita expresamente lo que queda fuera. No amplíes el trabajo con refactors o mejoras no solicitadas.
6. Registra cualquier decisión que tomes sin indicación expresa del usuario, con su motivo e impacto.

## Redacción del plan

1. Obtén la fecha actual en formato ISO `YYYY-MM-DD` con `date +%F`.
2. Toma `num_issue` y `titulo` de la issue localizada con `gh`; nunca los inventes ni los alteres.
3. Completa la plantilla `assets/template.md` sin cambiar sus secciones ni dejar marcadores sin sustituir.
4. Escribe el plan en español, salvo identificadores, rutas, comandos y fragmentos de código.
5. Guarda el cuerpo del plan en un archivo temporal, por ejemplo `/tmp/opencode/plan-<num_issue>.md`, para publicarlo con `--body-file` y evitar problemas de escapado.

## Publicación del plan en la issue

1. Comprueba si la issue ya tiene un comentario con un plan anterior (`gh issue view <num> --comments`). Si existe:
   - Pregunta al usuario si debe actualizarse ese plan o publicarse uno nuevo.
   - Para actualizarlo, edita el último comentario del plan:

     ```bash
     gh issue comment <num> --edit-last --body-file /tmp/opencode/plan-<num_issue>.md
     ```

     Antes, verifica que el comentario a editar (`--edit-last` edita el último) es realmente el plan y no otro comentario; si no lo es, publícalo como comentario nuevo.
   - No elimines ni sobrescribas un plan existente sin confirmación expresa.
2. Si no hay plan previo, publícalo como comentario nuevo:

   ```bash
   gh issue comment <num> --body-file /tmp/opencode/plan-<num_issue>.md
   ```

3. No modifiques el título, el cuerpo ni el estado de la issue; solo añade o edita el comentario del plan.

## Contenido obligatorio

- **Metadatos:** fecha, número de issue real, título, tipo (`feature` o `bug`) y estado inicial `pendiente`.
- **Objetivo:** resultado observable, no una lista de cambios técnicos.
- **Alcance:** incluye exclusiones explícitas.
- **Contexto inicial:** comportamiento actual, causa raíz o hipótesis si es un bug, arquitectura y flujo relevantes, rutas y símbolos concretos, tests existentes, comandos, restricciones y riesgos. Debe permitir empezar sin repetir la investigación.
- **Tareas:** pasos ordenados y atómicos, cada uno estimado en **5-10 minutos**. Divide cualquier tarea mayor. Cada tarea debe incluir en el mismo checkbox:
  - el código que se creará o modificará, con rutas y símbolos concretos;
  - el test que se creará o actualizará, con archivo y casos que verifican ese cambio;
  - el comando de comprobación más específico posible.

  No crees tareas aisladas de implementación sin su prueba ni tareas aisladas de pruebas para código desarrollado en otra tarea. Marca una tarea solo cuando su código y su prueba estén completos y pase su comprobación.
- **Criterios de aceptación:** condiciones observables y verificables que determinan si el trabajo está terminado. Incluye comportamiento esperado, casos límite relevantes, ausencia de regresiones y validación final.
- **Dudas abiertas y decisiones:** separa las preguntas pendientes de las decisiones autónomas. Escribe `Ninguna` cuando corresponda; no ocultes incertidumbres.

## Revisión final

Antes de publicar, relee el cuerpo del plan y comprueba que:

- Los metadatos reflejan la issue real localizada con `gh`.
- No hay placeholders, afirmaciones sin investigar ni cambios de código fuera del plan.
- Todas las tareas duran 5-10 minutos, contienen código y test, y tienen checkbox.
- Todos los criterios de aceptación tienen checkbox y son comprobables.
- Las tareas cubren el objetivo sin exceder el alcance.
- El contexto menciona archivos y pruebas reales del repositorio.

Publica el plan según la sección anterior y devuelve al usuario la URL de la issue junto con un resumen breve del enfoque y de las dudas bloqueantes, si las hay.
