# Fase A: interior del proyecto

Inicio: `npm start`, luego `/projects/erp-corporativo` (redirige a `summary`).
Validación: `npm run build` y `node scripts/test-phase-a.mjs`.

- `project-context.service.ts`: contrato tipado, mock, roles y matriz de permisos UI.
  Admin y Gerente ven todas las secciones; los demás roles tienen una lista explícita.
  No es autorización de backend. Las modalidades no modifican permisos en esta fase.
- `project.routes.ts`: 15 rutas lazy, resolver, redirección y página no encontrada.
  `atlas` y `1` son alias del mock para mantener enlaces anteriores.
- `project-section.ts`: composición única de PageHeader y las cinco plantillas.
- `shared/templates/screen-templates.ts`: slots reutilizables; sin lógica de negocio.
- `navigation.service.ts`: grupos como datos, permisos y activo derivado de URL.
- `AnimationService`: salida de ruta esperada por guard antes de desmontar;
  entrada 200ms derivada de base − 2 × stagger; salida fast 150ms.
  Las transiciones usan gsap.matchMedia para movimiento reducido.
- Los filtros se conservan en el contexto durante la navegación entre secciones.
  Se limpian al abandonar el proyecto. No persisten al recargar el navegador.
- El selector de rol/modalidad aparece solo con isDevMode; `npm start` usa development.

Verificación manual pendiente en navegador:
1. Abrir cada enlace, recargar y comprobar el activo, incluido requirements/REQ-001.
2. Cambiar rol, verificar grupos ocultos y acceso directo restringido.
3. Cambiar modalidad, navegar y comprobar contexto; salir y volver para reiniciar mock.
4. Escribir una búsqueda, abrir detalle y volver para comprobar conservación.
5. Probar detalle por debajo de 1280px, pestaña Información, temas y movimiento reducido.
6. Probar proyecto inexistente y sección inexistente, con sus enlaces de regreso.

El asistente solo representa la estructura: permite avanzar hasta el resumen;
la confirmación real está pendiente de una fase posterior.
