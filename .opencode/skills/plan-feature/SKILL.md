---
name: plan-feature
description: . Crea únicamente un plan de implementación. Úsala cuando haya que planificar una tarea o la resolución de un bug.
---

# Planificar una funcionalidad o un bug

Crea únicamente un plan de implementación. No modifiques código de producción ni tests durante esta skill.

## Entrada necesaria

Obtén de la petición:

- Número de issue.
- Descripción de la funcionalidad o del bug.
- Comportamiento esperado y, para un bug, pasos de reproducción si están disponibles.

Si falta el número de issue, pregúntalo: forma parte obligatoria del nombre y no debes inventarlo. Si falta información que cambie materialmente el alcance o la solución, pregunta antes de cerrar el plan. Las dudas menores no bloqueantes se registran al final.

## Investigación

1. Lee los `AGENTS.md` aplicables, la documentación relevante y la plantilla `assets/template.md` situada junto a este `SKILL.md`.
2. Inspecciona el código y los tests necesarios para comprender el estado actual, el flujo afectado, las convenciones y los puntos de integración.
3. Para un bug, distingue hechos comprobados de hipótesis e identifica la causa raíz cuando el código lo permita. Incluye una prueba de regresión en las tareas.
4. Para una funcionalidad, localiza implementaciones y pruebas análogas que deban seguirse como patrón.
5. Delimita expresamente lo que queda fuera. No amplíes el trabajo con refactors o mejoras no solicitadas.
6. Registra cualquier decisión que tomes sin indicación expresa del usuario, con su motivo e impacto.

## Creación del archivo

1. Obtén la fecha actual en formato ISO `YYYY-MM-DD` con `date +%F`.
2. Genera `<breve_descripcion>` como slug ASCII en minúsculas, separado por guiones y sin artículos innecesarios.
3. Crea el directorio `plans/` si no existe y guarda el plan como:

   ```text
   plans/<fecha>-<num_issue>-<breve_descripcion>.md
   ```

   Usa el número de issue sin `#` ni otros prefijos. No sobrescribas un plan existente sin confirmación.
4. Completa la plantilla `assets/template.md` sin cambiar sus secciones ni dejar marcadores sin sustituir.
5. Escribe el plan en español, salvo identificadores, rutas, comandos y fragmentos de código.

## Contenido obligatorio

- **Metadatos:** fecha, número de issue, título, tipo (`feature` o `bug`) y estado inicial `pendiente`.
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

Antes de responder, relee el archivo y comprueba que:

- El nombre y la ubicación cumplen el formato indicado.
- No hay placeholders, afirmaciones sin investigar ni cambios de código fuera del plan.
- Todas las tareas duran 5-10 minutos, contienen código y test, y tienen checkbox.
- Todos los criterios de aceptación tienen checkbox y son comprobables.
- Las tareas cubren el objetivo sin exceder el alcance.
- El contexto menciona archivos y pruebas reales del repositorio.

Devuelve la ruta del plan y un resumen breve de su enfoque y de las dudas bloqueantes, si las hay.
