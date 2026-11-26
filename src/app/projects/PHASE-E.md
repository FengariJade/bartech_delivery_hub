# Fase E — implementación y verificación

## Pantallas
- Conformidades e informes: tres pestañas con permisos, informe en drawer, asistente de cinco pasos, bloqueo de periodo, regularizaciones separadas, conformidad total/parcial, acta, XLSX, facturas y pagos.
- Archivos: 18 registros, filtros, lista/cuadrícula, selección y arrastre, validación, metadatos, versiones, reemplazo y eliminación confirmada. Los archivos subidos en la sesión se pueden descargar.
- Comunicaciones: 25 mensajes, tabla de hilos, compositor, adjuntos, menciones, Ctrl+Enter, correo original y comentarios internos ocultos a clientes.
- Miembros: seis integrantes y tres contactos, roles, carga semanal, actividad y retirada con desasignación.
- Auditoría: 60 eventos iniciales, filtros, diffs y paginación de 12 elementos; sin edición o eliminación.
- Configuración: siete secciones, fases editables, contactos, fuentes maestras únicas, conectores simulados, estados/transiciones, umbrales y eliminación con nombre exacto.
- Detalle de requerimiento: reutiliza Comunicaciones y Auditoría mediante `reqId`; nueve pestañas implementadas.

## Servicios
`phase-e.services.ts` contiene ClosingService, BillingService, FilesService, CommunicationsService, MembersService, AuditService y ProjectSettingsService. Los repositorios de signals se separan por ID de proyecto. Las operaciones sensibles comprueban roles además de ocultar sus controles.

## Correcciones de coherencia
- Se habilitó Conformidades para Líder técnico y Comercial; Facturación mantiene su propia restricción de roles.
- Se conectó Auditoría con cambios en requerimientos, contratos, estimaciones y horas, conservando valores anteriores y nuevos.
- Horas impide registrar o validar en un periodo bloqueado; una regularización crea un asiento separado sin cambiar el informe aprobado.
- Fechas sin hora conservan su día calendario en America/Lima.
- Los mensajes sin enviar avisan al navegar o cambiar de pestaña; ESC respeta el modal situado sobre un drawer.
- Fases adicionales dejan de producir fechas indefinidas; nombre, cliente y fases guardadas se mantienen al volver al proyecto durante la sesión.
- Se reutilizan VersionTag, UserStamp, AlertBadge y DateField en celdas; vencimientos muestran texto e icono además del color.
- Los componentes añadidos usan tokens, iconos rellenos y GSAP con reducción de movimiento; historial limita el escalonado inicial a 12 elementos.

## Verificación
- Compilación Angular en producción con TypeScript y plantillas estrictas.
- Pruebas de fases A, B, C, D y E; la prueba de A se actualizó porque todavía exigía los placeholders anteriores.
- `npm run test:phase-e` verifica semillas, aislamiento, roles, bloqueo, regularización, conformidad parcial inalterable, facturación, configuración y auditoría.
- Archivo XLSX comprobado como ZIP/OOXML válido mediante el lector ZIP y XML de .NET.

## Límites de esta entrega mock
- Datos, conexiones, envíos y pagos se simulan en memoria; recargar la aplicación reinicia los servicios. No se envían correos ni se contacta a sistemas externos.
- Los adjuntos precargados representan metadatos de demostración; solo los archivos subidos en la sesión tienen un binario descargable.
- PDF y acta abren una vista imprimible para guardar como PDF desde el navegador. XLSX es una descarga directa.
- El workflow usa identificadores internos estables: renombrar u ordenar estados conserva los tickets; las etiquetas y transiciones configuradas se aplican en Requerimientos.
- No se pudo realizar QA visual/interactivo: el plugin de navegador falla al inicializar porque falta browser-service.mjs en su runtime. No se afirma validación visual de claro/oscuro, responsive o foco de extremo a extremo.
- El CSS heredado conserva valores literales; esta fase no rehace los estilos de fases anteriores. No se afirma haber eliminado todos los valores fuera de tokens de la aplicación completa.
