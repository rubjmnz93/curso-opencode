---
fecha: "{{FECHA_ISO}}"
num_issue: "{{NUM_ISSUE_SIN_ALMOHADILLA}}"
titulo: "{{TITULO}}"
tipo: "{{FEATURE_O_BUG}}"
estado: "pendiente"
---

# {{TITULO}}

## Objetivo

{{RESULTADO_OBSERVABLE_QUE_DEBE_CONSEGUIRSE_Y_PARA_QUIEN}}

## Alcance

### Incluye

- {{CAMBIO_O_COMPORTAMIENTO_INCLUIDO}}

### No incluye

- {{TRABAJO_EXCLUIDO_EXPLICITAMENTE}}

## Contexto inicial

### Estado actual

{{COMPORTAMIENTO_ACTUAL_Y_PROBLEMA_O_NECESIDAD._PARA_UN_BUG_INDICAR_REPRODUCCION_RESULTADO_ACTUAL_Y_ESPERADO_Y_CAUSA_RAIZ_O_HIPOTESIS_DIFERENCIANDO_HECHOS_DE_SUPOSICIONES}}

### Arquitectura y flujo relevante

{{FLUJO_AFECTADO_Y_RELACION_ENTRE_COMPONENTES}}

### Archivos y símbolos de referencia

- `{{RUTA_REAL}}` — `{{SIMBOLO_O_SECCION}}`: {{PAPEL_EN_EL_CAMBIO}}
- `{{RUTA_TEST_REAL}}` — {{PATRON_O_COBERTURA_EXISTENTE}}

### Restricciones y riesgos

- {{CONVENCION_RESTRICCION_COMPATIBILIDAD_O_RIESGO_RELEVANTE}}

### Comandos y validación existentes

- `{{COMANDO_REAL}}` — {{PROPOSITO}}

## Tareas

<!-- Cada tarea dura 5-10 minutos e incluye su implementación y su prueba. Añade tantas como sean necesarias y elimina este comentario. -->

- [ ] **T01 — {{ACCION_CONCRETA}}** (5-10 min)
  - **Código:** {{ARCHIVOS_SIMBOLOS_Y_CAMBIO_PRECISO}}
  - **Test:** {{ARCHIVO_Y_CASOS_QUE_PRUEBAN_ESTE_CAMBIO}}
  - **Comprobación:** `{{COMANDO_ESPECIFICO}}`

- [ ] **T02 — {{ACCION_CONCRETA}}** (5-10 min)
  - **Código:** {{ARCHIVOS_SIMBOLOS_Y_CAMBIO_PRECISO}}
  - **Test:** {{ARCHIVO_Y_CASOS_QUE_PRUEBAN_ESTE_CAMBIO}}
  - **Comprobación:** `{{COMANDO_ESPECIFICO}}`

## Criterios de aceptación

- [ ] {{COMPORTAMIENTO_ESPERADO_OBSERVABLE_Y_VERIFICABLE}}
- [ ] {{CASO_LIMITE_O_ERROR_RELEVANTE}}
- [ ] {{AUSENCIA_DE_REGRESIONES_Y_VALIDACION_FINAL_CON_COMANDO_SI_PROCEDE}}

## Dudas abiertas y decisiones

### Dudas abiertas

- {{PREGUNTA_PENDIENTE_Y_SU_IMPACTO_O_NINGUNA}}

### Decisiones tomadas por el agente

- **Decisión:** {{DECISION_AUTONOMA_O_NINGUNA}}
  - **Motivo:** {{JUSTIFICACION}}
  - **Impacto:** {{CONSECUENCIA_PARA_ALCANCE_O_IMPLEMENTACION}}
