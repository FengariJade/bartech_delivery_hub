# Fase D — Operación del proyecto

Las rutas estimates, hours, development, quality y deliveries montan componentes independientes con input opcional reqId. Operations comparte la implementación entre rutas y pestañas del detalle. La pestaña Actividades usa la misma infraestructura. Comunicaciones y Auditoría permanecen como placeholders de Fase E.

## Datos y reglas

phase-d.services.ts contiene EstimatesService, TimesheetService, DevelopmentService, QualityService, ReleasesService y ActivitiesService. Los registros se guardan en signals aislados por proyecto. Los cambios son de demostración y se pierden al recargar. Las evidencias adjuntas conservan metadatos, no suben archivos a un servidor. Las URLs técnicas señalan repositorios mock.

- 10 estimaciones; REQ-2026-0148 conserva v1 aprobada y v2 pendiente. Aprobar una revisión reserva solamente el incremento respecto de la versión aprobada previa.
- 40 sesiones de horas de 4 desarrolladores. Aprobadas y facturables se calculan por separado; una sesión rechazada nunca cuenta como facturable.
- 2 repositorios, 25 commits y 4 PR/MR; sincronización simulada.
- 15 casos de prueba, 5 defectos y 4 observaciones (2 clasificadas).
- 3 releases con Desarrollo, QA y Producción. Producción exige ambientes anteriores, checklist, rollback, evidencia y ausencia de defectos bloqueantes. Revertir conserva el historial.

Las nuevas directivas de shared/ui/operational-motion.ts reutilizan MOTION y AnimationService. DataTable conserva su paginación, densidad y límite de 12 filas animadas. Las superposiciones reutilizan Drawer, Modal + GuardedModal y ConfirmService.

## Validación

- npm run build: compilación Angular y plantillas estrictas.
- node tests/run-phase-d.mjs: cantidades, versiones, reservas, permisos, validaciones, aislamiento, despliegue bloqueado, despliegue válido y reversión.
- node tests/run-phase-c.mjs y node tests/phase-b.test.mjs: regresiones de las fases existentes.

La revisión visual interactiva no pudo ejecutarse en esta sesión porque el runtime del navegador no encuentra browser-service.mjs. No se verificaron visualmente los breakpoints ni los temas en un navegador.
