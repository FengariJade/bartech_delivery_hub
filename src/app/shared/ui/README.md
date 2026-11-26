# Librería transversal · Fase B

La galería se encuentra en `/dev/components` con `npm start`. La ruta no se registra en producción. Los datos de galería son demostrativos; las secciones del proyecto permanecen intactas.

Importar componentes y tipos desde `shared/ui`. Todos son standalone. Los modelos de usuario, estados y niveles de alerta están en `ui.models.ts`; `STATUS_TONES` es el mapa central. Los estilos globales `ui.css` reutilizan los tokens existentes y añaden aliases semánticos con contraste suficiente. Tailwind expone estos aliases y la escala de espacio.

## Compatibilidad con Fase A

`StatusBadge` y `EmptyState` ya existían en `page-header.ts`: se reexportan, **no se duplican ni modifican**. Para el contrato de Fase B importar también sus directivas opcionales:

```html
<app-status-badge uiStatus [status]="EntityStatus.Approved" size="sm" />
<app-empty-state uiEmpty title="Sin registros" description="Comienza aquí."
  actionLabel="Crear registro" (create)="createRecord()" />
```

Imports: `[StatusBadge, StatusBadgeAppearance, EmptyState, EmptyStateAction]`.
Los consumidores de Fase A conservan su aspecto original. Toast, Tooltip, ThemeToggle, Card, AnimationService y appCollapse se reutilizan sin cambios. Las directivas de accesibilidad y movimiento reducido complementan las primitivas originales.

## Contratos

- Fechas: proporcionar un `Date`, timestamp o ISO con offset explícito. La presentación usa date-fns con `TZDate` en `America/Lima`. `DateField.now` permite controlar el reloj para pruebas. SLA actualiza su reloj cada minuto.
- Tabla: `TableColumn<T>` define `id`, `header`, `accessor`, `type`, `align` y `sortable`. `rowKey` debe ser estable y único. `rowClick`, `rowAction`, `batchAction`, `selectionChange`, `retry` y `create` son eventos; el consumidor maneja persistencia y autorización. Actualizar `rows` con un array nuevo para animar eliminaciones antes de retirar filas. La selección persiste entre páginas. En modo virtual se reemplaza la paginación por scroll CDK.
- Drawer: montar con `@if(open())`, escuchar `(closed)` y desmontar entonces. `dirty` activa confirmación de descarte; `hasFooter` habilita contenido `[drawerFooter]`. Cerrar con ESC, fondo o botón usa el mismo ciclo de salida y restauración de foco.
- ConfirmService: `const ok = await confirmService.confirm({title, summary, confirmLabel, requireName, requireCheckbox})`. Los diálogos concurrentes se encolan; Cancelar recibe foco inicial. La promesa se resuelve después de la salida.
- ToastService: `success/info/warning/error(message)` o `show(message, variant)`. Reutiliza Toast; apila mensajes durante cuatro segundos y devuelve una función de cierre.
- Alertas: `resolve`, `snooze` y `attended` emiten intención. La auditoría y persistencia pertenecen al servicio de dominio. `attended` se emite después de colapsar.
- Evidencias: `activate` entrega la evidencia; el consumidor resuelve descarga/apertura. No se inventan URLs o descargas.
- Movimiento: GSAP usa `MOTION`; las transiciones CSS usan sus equivalentes de tokens. Los medidores interpolan valores; los overlays esperan la salida. Se respeta movimiento reducido en las adiciones.

## Validación

`npm run build -- --configuration development` compila también la galería con strict templates. `npm run build` valida producción. `node tests/phase-b.test.mjs` comprueba fechas de Lima, estados semánticos, contraste de textos y unicidad de selectores.
