# Bartech Workspace

Base Angular 20 standalone, signals, Tailwind CSS y GSAP.

## Desarrollo

```sh
npm install
npm start
```

`npm run build` genera `dist/hub/browser`. Configurar el servidor con fallback a index.html para rutas profundas.

## Organización

- core/: tokens de animación, temas persistentes y navegación reactiva.
- shared/: tarjetas, gráficos, iconos Phosphor Fill y primitivas de overlays.
- layout/: rail fijo, panel contextual, topbar y selector de tema.
- features/: dashboard de ejemplo reutilizado en las rutas de proyecto.
- src/tokens.css y tailwind.config.cjs: sistema visual compartido.

Los datos son de demostración. Las rutas secundarias muestran el mismo dashboard provisional. No se incluye backend ni autenticación.

Limitaciones pendientes: focus trap en Modal; cierre animado en búsqueda/notificaciones y panel contextual; animación individual de dibujo de gráficos y contadores; hover centralizado GSAP. Los gráficos son ilustrativos y algunos tienen datos internos fijos. El panel contextual se oculta en móvil, manteniendo el rail.


Prompt de creación de la web:

Crea la base de una app web de intranet para gestión de proyectos (y más módulos a futuro) usando ANGULAR (v20+, standalone components, signals) + TAILWIND CSS + GSAP. Primero quiero consolidar el sistema visual y el shell de la app; las secciones definitivas las añadiré después. Usa contenido de ejemplo genérico (proyectos, tareas, equipo, actividad).

=====================================
1. ESTRUCTURA DEL SHELL
=====================================

Layout en 3 zonas: sidebar de dos niveles + área principal.

SIDEBAR (dos columnas):
- Rail izquierdo (~64px), SIEMPRE fijo: logo circular arriba, 4-5 iconos de contexto (inicio, proyectos, bandeja, equipo, ajustes), y abajo el selector de tema (sol/luna, el activo en pastilla blanca) y el avatar del usuario.
- Panel contextual derecho (~230px): nombre de la app en grande y negrita, grupos de enlaces con encabezado pequeño en gris, cada enlace con icono a la izquierda. El activo es una "píldora" con el color de contraste (blanco en oscuro, acento en claro).
- El contenido del panel contextual NO es fijo: se renderiza desde la ruta.
  · "/" → menú global (Overview, Tareas, Actividad, Comentarios + grupos Favoritos, Chat, Espacios).
  · "/projects/:id" → menú del proyecto (enlace "← Todos los proyectos", y Resumen, Tareas, Archivos, Miembros, Configuración).
  · Los menús se definen como datos (arrays/objetos) en un servicio con signals; el activo se calcula desde la URL (Router), no desde clics.
  · El rail mantiene activo "Proyectos" mientras estés dentro de uno.
- La sidebar es oscura en ambos temas (en modo claro puede ser casi negra sobre fondo claro, como en el diseño de referencia).
ÁREA PRINCIPAL: topbar ligera (búsqueda, notificaciones, usuario) + contenido en rejilla tipo BENTO.

=====================================
2. ESTÉTICA (referencia adjunta: dashboard tipo bento)
=====================================
- Layout bento: rejilla CSS grid de tarjetas de distintos tamaños (12 columnas en desktop, 1 en móvil), gap de 16-20px.
- Tarjetas: fondo blanco (claro) / superficie oscura elevada (oscuro), radio grande (16-20px), borde 1px muy sutil, sombra casi imperceptible, padding generoso (20-24px). Una tarjeta destacada puede ser totalmente oscura incluso en modo claro.
- Cabecera de cada tarjeta: icono relleno en un cuadrito redondeado + título pequeño en peso medio, y a la derecha un dato secundario o "Ver todo".
- Un único color de acento dominante (índigo/violeta, ~#5B5BF0) más acentos secundarios semánticos: verde (positivo), naranja (atención), rojo (negativo). Usa los secundarios con moderación.
- Fondo de página gris muy claro (#F3F4F8) en claro; casi negro azulado (#0B0C10) en oscuro.
- Tipografía geométrica sans (Outfit, Urbanist o similar). Números grandes y en semibold para KPIs, etiquetas pequeñas en gris, variaciones con flecha y color (↑ verde / ↓ rojo).
- Mucho aire, jerarquía clara: dato grande, etiqueta pequeña, contexto secundario.
GRÁFICOS (rasgo clave del estilo):
- Transparentes y ligeros, con color acentuado: rellenos con opacidad (10-30%), trazos finos con el acento, sin fondos ni rejillas pesadas.
- Tipos a incluir como componentes reutilizables: 
  · barra de progreso segmentada (rayitas verticales, rellenas vs. apagadas),
  · gráfico radial segmentado con número central,
  · mapa de calor / cuadrícula de puntos con celdas de distinta intensidad,
  · barras de puntos con degradado (naranja → verde) sobre tarjeta oscura,
  · línea con punto resaltado y tooltip flotante oscuro,
  · barras horizontales comparativas ("Promedio" vs "Tu resultado") con marcador,
  · tabla de métricas con barras de porcentaje y variación.
- Impleméntalos con SVG/CSS propio o una librería ligera, pero SIEMPRE leyendo colores desde variables CSS para que cambien con el tema.
- Lista de personas: avatar redondo + nombre + cargo + menú "...".
=====================================
3. MODO CLARO / OSCURO
=====================================
- Define tokens como variables CSS (--bg, --surface, --surface-2, --border, --text, --text-muted, --accent, --accent-soft, --success, --warning, --danger) en :root y en [data-theme="dark"], y mapéalos en tailwind.config (darkMode: 'class' o selector de atributo).
- Servicio ThemeService con signal, persistencia en localStorage y respeto a prefers-color-scheme en la primera carga.
- Modo oscuro: superficies con ligera elevación por luminosidad (no por sombra), gráficos con un leve "glow" suave en el acento, bordes sutiles. Debe verse igual de pulido que el claro.
- El cambio de tema debe hacer una transición suave de colores (~250ms), sin parpadeos.
=====================================
4. ICONOGRAFÍA
=====================================
- Solo iconos RELLENOS (filled/solid), nunca de línea. Usa un único set coherente (Phosphor Fill, Material Symbols Rounded con FILL 1, o Remix Icon Fill).
- Tamaño uniforme (20px en navegación, 16px en contextos pequeños), color heredado con currentColor.
- Crea un componente <app-icon name="..."> centralizado para no importar iconos sueltos.
- Estado activo: icono relleno en color de contraste; inactivo: gris atenuado.
=====================================
5. SISTEMA DE ANIMACIÓN (GSAP) — CONSISTENCIA ES LO PRIORITARIO
=====================================

Centraliza todo en un AnimationService y directivas Angular, con constantes compartidas. Nada de valores sueltos por componente.

Tokens de animación:
- Duraciones: fast 0.15s, base 0.3s, slow 0.5s.
- Easings: entrada "power3.out", salida "power2.in", movimiento de posición "power2.inOut".
- Stagger estándar: 0.05s entre elementos.
- Distancia de desplazamiento estándar: 12px.
Regla de simetría (apertura/cierre):
- Todo lo que aparece y desaparece usa el MISMO lenguaje: entrada = fade-in + translateY(12px→0) + leve scale(0.98→1); salida = el inverso, más rápido (~70% de la duración de la entrada).
- Aplica esto igual a: modales, dropdowns, menús "...", tooltips, toasts, paneles laterales, acordeones y cambio de contenido del panel de la sidebar.
- Acordeones/colapsables: animar height + opacity con GSAP, nunca saltos.
- Overlays: fondo con fade; el contenido entra después con un pequeño delay (0.05s).
Animaciones específicas:
- Carga del dashboard: las tarjetas entran en cascada (stagger) con fade + translateY.
- Gráficos: al aparecer, se "dibujan" (líneas con strokeDashoffset, barras creciendo desde 0, radial rellenándose, contadores numéricos subiendo hasta su valor).
- Cambio de ruta: el panel contextual de la sidebar hace salida (150ms) y entrada (200ms) del contenido; el rail no se mueve.
- Hover en tarjetas/enlaces: microelevación (y: -2px) y cambio de color en 0.15s.
- Cambio de tema: transición de colores global.
Implementación:
- Directivas reutilizables: appEnter, appStagger, appCollapse, appFloat (para dropdowns/tooltips).
- Usar gsap.context() y limpiar en ngOnDestroy; gsap.matchMedia() para respetar prefers-reduced-motion (si está activo, solo fades cortos sin movimiento).
- Para elementos que se destruyen (@if / router), la animación de salida debe completarse ANTES de eliminar el nodo del DOM.
=====================================
6. COMPONENTES BASE A ENTREGAR
=====================================

Shell (sidebar rail + panel contextual + topbar), Card, KpiCard, SegmentedProgress, RadialChart, HeatmapGrid, DotBarChart, LineChartTooltip, CompareBar, MetricsTable, PeopleList, Dropdown, Modal, Toast, Tooltip, ThemeToggle, AppIcon.

=====================================
7. ENTREGABLES
=====================================
- Estructura de carpetas (core/, shared/, layout/, features/) y rutas de ejemplo: "/" (dashboard bento) y "/projects/:id" (vista de proyecto con panel contextual distinto).
- tailwind.config con los tokens, archivo de variables CSS, ThemeService, AnimationService, directivas y los componentes anteriores.
- Una página de dashboard de ejemplo que reproduzca el layout bento de la imagen adaptado a gestión de proyectos (proyectos activos, tareas completadas, carga del equipo, tiempo medio de cierre, lista de miembros, actividad reciente).
- Código completo y funcional, comentado donde se definan los tokens y reglas de animación.



Prompt 2:

Continúa la app Angular + Tailwind + GSAP que ya tiene: shell, sidebar de dos niveles (rail + panel contextual), tokens claro/oscuro, iconos rellenos, AnimationService, directivas de animación y componentes base (Card, KpiCard, Modal, Dropdown, Toast, Tooltip, charts transparentes). NO redefinas nada de eso: reutiliza los mismos tokens, componentes y reglas de animación.

OBJETIVO DE ESTA FASE (A): construir solo el ESQUELETO del interior de un proyecto (/projects/:id): servicio de contexto, rutas, panel contextual, PageHeader y las 5 plantillas de pantalla. Las secciones se crean vacías, con una plantilla asignada y datos de ejemplo mínimos. NO construyas todavía el contenido real de cada sección ni componentes avanzados (eso viene en fases posteriores).

=====================================
1. EL CONTRATO MANDA: ProjectContextService
   Cada proyecto pertenece a un cliente y tiene UN contrato vigente. Crea un ProjectContextService con signals que exponga:
- project: { id, name, startDate, endDate, progress, status, phases[] }
- client: { name, type (empresa | personal), email, phone }
- contract: { modality, startDate, endDate, version }
- modality: 'bolsa_horas' | 'software_factory' | 'precio_fijo' | 'soporte_mensual' | 'mantenimiento_evolutivo'
- role: Admin | Gerente de servicio | Líder técnico | Desarrollador | QA | Comercial | Finanzas | Cliente solicitante | Cliente aprobador
- Signals derivadas (computed): isClientRole, canSee(section), modalityLabel.
  Se carga al entrar a /projects/:id (resolver o guard) y se limpia al salir. Con datos mock: proyecto "ERP Corporativo", cliente "Empresa ABC", contrato Bolsa de horas, 5 fases con la 3ª en curso, rol "Gerente de servicio". Permite cambiar rol y modalidad desde un selector temporal de desarrollo (solo en modo dev) para probar los permisos.
=====================================
2. RUTAS
=====================================
Ruta padre /projects/:id con layout propio y lazy loading por sección (standalone components, loadComponent):
/summary                 → plantilla DASHBOARD
/contract                → plantilla DETALLE
/requirements            → plantilla LISTA
/requirements/:reqId     → plantilla DETALLE
/estimates               → plantilla LISTA
/hours                   → plantilla LISTA
/development             → plantilla LISTA
/quality                 → plantilla LISTA
/deliveries              → plantilla LISTA
/closing                 → plantilla ASISTENTE + LISTA
/files                   → plantilla LISTA
/communications          → plantilla LISTA
/members                 → plantilla LISTA
/audit                   → plantilla LISTA
/settings                → plantilla CONFIGURACIÓN
Redirección por defecto: /projects/:id → /projects/:id/summary. Ruta inexistente → pantalla "No encontrado" con botón de volver. Si el id no existe → EmptyState con enlace a /projects.

=====================================
3. PANEL CONTEXTUAL DE LA SIDEBAR (modo proyecto)
=====================================
Cuando la ruta empiece por /projects/:id, el panel contextual (derecha del rail) muestra, en este orden:
- Arriba: enlace "← Todos los proyectos".
- Bloque de identidad: nombre del proyecto, cliente (gris, pequeño) y StatusBadge simple del estado.
- Grupo "General": Resumen · Contrato y horas
- Grupo "Operación": Requerimientos · Estimaciones · Horas
- Grupo "Calidad y entrega": Desarrollo · Calidad · Entregas
- Grupo "Cierre": Conformidades e informes
- Grupo "Proyecto": Archivos · Comunicaciones · Miembros · Auditoría · Configuración
  Reglas:
- Definido como DATOS (array de grupos con label, icono, ruta, permiso requerido) dentro del servicio de menús existente, no en el HTML.
- El ítem activo se calcula desde la URL (Router), no desde clics; la ruta /requirements/:reqId mantiene activo "Requerimientos".
- El rail mantiene activo "Proyectos" mientras estés dentro.
- Los ítems sin permiso para el rol se OCULTAN (no se desactivan). Un grupo sin ítems visibles también se oculta.
- Ítem activo con el nuevo selector/hover ya definido en el sistema (píldora de contraste); inactivos en gris con hover suave.
- Máximo 2 niveles de navegación: sección (panel) → pestañas internas.
=====================================
4. PAGEHEADER (igual en todas las pantallas)
=====================================
Componente <app-page-header> con inputs: title, subtitle, status (opcional), breadcrumb[], y slots para acción principal y acciones secundarias.
- Izquierda: breadcrumb pequeño gris arriba, título + StatusBadge en la misma línea base, subtítulo gris debajo.
- Derecha: UNA sola acción principal (botón relleno color acento) y acciones secundarias como botones discretos o menú "...", alineados al borde derecho del contenedor.
- Altura mínima 72px, todo centrado verticalmente.
- Breadcrumb clicable: Proyectos > ERP Corporativo > Requerimientos.
- Pestañas (<app-tabs>) opcionales debajo del header, con indicador deslizante animado.
=====================================
5. LAS 5 PLANTILLAS DE PANTALLA
=====================================
Crea cada plantilla como componente de layout reutilizable con ng-content/slots. Todas viven en el mismo marco: topbar → breadcrumb → PageHeader → contenido. Ninguna pantalla inventa estructura propia.

a) LISTA (<app-list-template>)
Slots: filtros (chips de filtros guardados + búsqueda) → contenido principal dentro de una Card (tabla o Kanban) → barra de acciones en lote → paginación.
Incluye el área para el DRAWER de detalle (aún sin contenido) y estructura para conservar filtros al volver.
b) DETALLE (<app-detail-template>)
PageHeader + Tabs + contenido principal (8 columnas) + panel lateral derecho (4 columnas) para metadatos, alertas y última actividad. En <1280px el panel lateral pasa a ser una pestaña extra.
c) FORMULARIO / ASISTENTE (<app-wizard-template>)
Pasos numerados con indicador de progreso, validación en línea, resumen antes de confirmar, pie fijo con "Atrás / Siguiente". Usable dentro de Modal grande o Drawer ancho.
d) DASHBOARD (<app-dashboard-template>)
Fila de KPIs → rejilla bento de 12 columnas → tablas de pendientes.
e) CONFIGURACIÓN (<app-settings-template>)
Lista de secciones a la izquierda (240px) + formulario a la derecha.

Cada sección de la ruta se crea como componente placeholder que usa su plantilla, con título, una Card de ejemplo y un EmptyState simple ("Sección en construcción"), para que la navegación completa funcione de punta a punta.

=====================================
6. ESPACIADO Y ALINEACIÓN (aplicar en plantillas)
=====================================
- Escala de 4px; solo múltiplos (4, 8, 12, 16, 20, 24, 32, 40).
- Contenedor de contenido centrado con max-width 1440px, padding lateral 24px (16px en móvil), gap entre tarjetas 20px, rejilla de 12 columnas.
- Card: padding 24px; cabecera con icono relleno en cuadrito 32px + título a la izquierda, dato secundario o "Ver todo" a la derecha, centrado vertical.
- Iconos 20px en navegación, 16px en contextos pequeños, gap icono-texto 8px, alineados al centro vertical.
- Información y textos alineados de forma consistente: texto a la izquierda, números a la derecha con tabular-nums, contenido centrado dentro del contenedor.
- Sin colores, tamaños ni espacios fuera de los tokens.
=====================================
7. ANIMACIONES (solo tokens existentes)
=====================================
Tokens: fast 0.15s · base 0.3s · slow 0.5s · stagger 0.05s · distancia 12px · entrada power3.out · salida power2.in (≈70% de la entrada) · posición power2.inOut. Prohibido bounce/elastic/back y valores sueltos.
Aplicar en esta fase:
- Cambio de sección: el contenido principal sale 150ms y entra 200ms (fade + translateY 12px). El rail y el panel contextual NO se mueven; solo cambia el ítem activo.
- Entrada del panel contextual al pasar de menú global a menú de proyecto (y viceversa): salida 150ms, entrada 200ms, con stagger 0.05s en los ítems.
- Primera carga de cada plantilla: tarjetas y bloques en cascada (appStagger).
- Pestañas: indicador desliza (power2.inOut, base); contenido con cross-fade con la misma regla de cambio de ruta.
- La animación de salida debe terminar antes de quitar el nodo del DOM; respetar prefers-reduced-motion con gsap.matchMedia (solo fades cortos).
=====================================
8. ENTREGABLES DE LA FASE A
=====================================
- ProjectContextService + modelos TypeScript tipados (strict).
- Rutas con lazy loading y resolver/guard del proyecto.
- Panel contextual de proyecto basado en datos con permisos por rol.
- PageHeader, Tabs y las 5 plantillas.
- Placeholders de las 15 rutas funcionando.
- Datos mock del proyecto "ERP Corporativo".
- Código completo, comentado donde se apliquen tokens y reglas de animación.
CHECKLIST: navegar a cualquier ruta del proyecto funciona y el ítem activo se resalta · recargar la página mantiene el activo · cambiar rol oculta ítems · ninguna sección usa estructura propia · todas usan solo tokens y animaciones del sistema · modo claro y oscuro se ven igual de pulidos.


Prompt 3:

Continúa la app Angular + Tailwind + GSAP. Ya existen: shell, sidebar de dos niveles, tokens claro/oscuro, iconos rellenos (<app-icon>), AnimationService y directivas (appEnter, appStagger, appCollapse, appFloat), componentes base (Card, KpiCard, Modal, Dropdown, Toast, Tooltip, charts transparentes) y, de la Fase A, ProjectContextService, rutas del proyecto, PageHeader, Tabs y las 5 plantillas. NO modifiques nada de eso: reutilízalo.

OBJETIVO DE ESTA FASE (B): crear la librería de componentes transversales que se usarán en TODAS las secciones del proyecto. Cada componente se crea UNA sola vez, con tokens del tema, iconos rellenos, animaciones del sistema, y se muestra en una página de galería para revisarlos. No construyas todavía el contenido de las secciones.

=====================================
1. REGLAS COMUNES A TODOS LOS COMPONENTES
- Standalone, signals, inputs tipados (strict), carpeta shared/ui/. Un componente por carpeta.
- Colores, radios, sombras y espacios SOLO desde tokens (variables CSS mapeadas en Tailwind). Nada escrito a mano.
- Colores semánticos fijos: verde = correcto/aprobado · ámbar = atención · rojo = crítico/vencido · azul = informativo · violeta = pendiente de acción · gris = neutro. El color NUNCA es el único indicador: siempre va con icono relleno o texto.
- Deben verse pulidos en modo claro y oscuro (en oscuro: superficies por luminosidad y glow suave en acentos).
- Accesibles: teclado completo, foco visible, roles/aria, contraste AA.
- Animaciones solo con los tokens: fast 0.15s · base 0.3s · slow 0.5s · stagger 0.05s · distancia 12px · entrada power3.out · salida power2.in (≈70% de la entrada). Prohibido bounce/elastic/back. Respetar prefers-reduced-motion. La animación de salida termina antes de quitar el nodo.
- Alturas y espaciado en múltiplos de 4px. Texto a la izquierda, números a la derecha con tabular-nums, todo centrado verticalmente.
=====================================
2. COMPONENTES DE DATOS (bloque estándar de toda entidad)
=====================================
a) StatusBadge
Pastilla con punto/icono + texto. Input: status (enum) y tone. Mapa central estado→color (ej. En desarrollo=azul, Aprobada=verde, En riesgo=ámbar, Vencida=roja, Pendiente de aprobación=violeta, Borrador=gris). Tamaños sm/md. Fondo con opacidad baja del color y texto en el color pleno.

b) UserChip y UserStamp
UserChip: avatar redondo (iniciales si no hay foto) + nombre (+ cargo opcional). Tamaños sm/md.
UserStamp: "Kevin · hace 2 h" con la fecha exacta en Tooltip. Se usa para creado por / modificado por.

c) DateField
Muestra fechas con formato ÚNICO dd/MM/yyyy HH:mm, zona America/Lima (date-fns). Variante solo fecha y variante relativa. Resalta en ámbar/rojo si la fecha está próxima/vencida (opcional).

d) HoursBar
Barra comparativa "Estimado vs Real" reutilizando el estilo de CompareBar: dos barras horizontales con marcador, valores a la derecha y desviación en % con flecha y color (↑ rojo si excede, ↓ verde si ahorra). Animación: las barras crecen desde 0 al aparecer y se animan (no saltan) al cambiar de valor.

e) SlaIndicator
Icono relleno + tiempo restante ("2 h 15 min" / "Vencido hace 1 d"). Verde (en plazo), ámbar (en riesgo), rojo (vencido). Variante compacta para tablas.

f) BalanceMeter
Tres saldos separados: contratadas, reservadas (trabajos aprobados) y consumidas, más disponible. Variante radial (número central) y variante barra segmentada. Estilo transparente con acento; cambia a ámbar/rojo según el umbral configurable. Se rellena animado al aparecer.

g) ChannelTag y VersionTag
ChannelTag: Correo · Portal · Manual · API, con icono relleno y color neutro. VersionTag: "v2" en pastilla pequeña monoespaciada.

h) ApprovalStamp
Bloque "Aprobado por [UserChip] · [DateField] · versión [VersionTag]" con icono de check relleno. Estados: aprobado, rechazado, pendiente. Aparece con fade + scale 0.98→1 (sin rebote).

i) EvidenceList
Lista de evidencias con icono por tipo (archivo, imagen, log, correo, commit, PR/MR, prueba), nombre, autor, fecha y acción de abrir/descargar. Cada fila con hover de fondo en fast.

j) ActivityTimeline
Línea vertical con puntos: hora, texto, autor (UserChip sm) y, si aplica, "valor anterior → valor nuevo". Los ítems entran en cascada (stagger). Soporta agrupar por día.

=====================================
3. ALERTAS
=====================================
AlertBanner (inline dentro de una entidad) y AlertBadge (contador en campana/listas).
- 4 niveles: Crítica (rojo), Advertencia (ámbar), Informativa (azul), Pendiente de acción (violeta). Cada uno con icono relleno distinto.
- Contenido: título (qué pasó), quién debe actuar, desde cuándo y botón directo de resolución. Acciones: Posponer y Marcar como atendida (emiten evento; el registro de quién/cuándo lo hará el servicio).
- Se pliega/despliega con appCollapse (height + opacity) y al cerrar colapsa antes de quitarse del DOM.
- Ejemplos de alertas para la galería: SLA próximo a vencer, bolsa bajo umbral, desviación sobre estimación, estimación pendiente de aprobación, conformidad pendiente.
=====================================
4. TABLA
=====================================
DataTable genérica (sobre Angular CDK; TanStack Table opcional):
- Definición de columnas por configuración (header, accessor, tipo: texto | número | fecha | badge | usuario | acciones, alineación).
- Cabecera fija, orden por columna, columnas configurables, selección en lote con barra de acciones flotante, paginación, virtualización para muchas filas.
- Densidad cómoda (fila 52px) y compacta (40px). Padding horizontal 16px.
- Hover de fila con cambio de fondo en fast; clic en fila emite evento (abrirá Drawer). Menú "..." por fila.
- Animación: stagger solo en las primeras 12 filas al cargar; al eliminar una fila, colapsa height + fade antes de quitarla.
- Estados integrados: loading (Skeleton), vacío (EmptyState), error (ErrorState).
=====================================
5. OVERLAYS Y FEEDBACK
=====================================
a) Drawer (panel derecho)
Ancho 480/720px, cabecera con título + cerrar, cuerpo con scroll, pie opcional fijo. Cierra con ESC y clic en fondo, atrapa foco y lo devuelve al origen, avisa si hay cambios sin guardar.
Animación: fondo fade; panel fade + translateX 24px→0 (base, power3.out); cierre inverso al ~70% de duración.

b) ConfirmDialog (acciones destructivas o financieras)
Ancho 420px. Muestra título, resumen del efecto ("Se eliminará el proyecto X y sus N requerimientos"), botón peligro rojo a la derecha y "Cancelar" a la izquierda. Variante con confirmación fuerte: exigir escribir el nombre o marcar una casilla antes de habilitar el botón.
Animación idéntica al Modal existente (fade + translateY 12 + scale 0.98→1 con 0.05s de delay; cierre inverso).
Servicio ConfirmService con API de promesas: const ok = await confirm({...}).

c) Toast y estados
Reutiliza el Toast existente; añade ToastService con variantes success/info/warning/error, apilables abajo-derecha, 4 s.

d) EmptyState
Centrado: icono relleno grande en círculo suave, título, texto corto y botón para crear el primer registro.

e) ErrorState
Mensaje simple, qué hacer y botón "Reintentar".

f) Skeleton
Variantes: línea, avatar, tarjeta, fila de tabla, KPI. Shimmer suave con tokens; al llegar los datos, fade al contenido real.

=====================================
6. ESPACIADO Y ALINEACIÓN (aplicar en todos)
=====================================
- Escala 4px (4, 8, 12, 16, 20, 24, 32, 40).
- Iconos 20px (navegación) / 16px (contextos pequeños), gap icono-texto 8px, centrados verticalmente.
- Formularios dentro de Drawer/Modal: etiqueta arriba (12px gris), campo 40px de alto, gap 16px entre campos y 24px entre grupos; error debajo en rojo con icono; pie con borde superior, padding 16–24px y botones a la derecha (secundario izquierda, principal derecha).
- Cada componente debe quedar bien centrado y alineado dentro de una Card de 24px de padding.
=====================================
7. GALERÍA DE COMPONENTES (para revisar)
=====================================
Crea la ruta /dev/components (solo modo desarrollo) con una página que muestre cada componente en todas sus variantes y estados (claro/oscuro con el ThemeToggle, cargando, vacío, error), con botones para abrir Drawer, ConfirmDialog, Toast y Alertas. Sirve como referencia viva del diseño.

=====================================
8. ENTREGABLES DE LA FASE B
=====================================
StatusBadge, UserChip, UserStamp, DateField, HoursBar, SlaIndicator, BalanceMeter, ChannelTag, VersionTag, ApprovalStamp, EvidenceList, ActivityTimeline, AlertBanner, AlertBadge, DataTable, Drawer, ConfirmDialog + ConfirmService, ToastService, EmptyState, ErrorState, Skeleton y la galería /dev/components. Código completo, tipado estricto, comentado donde se apliquen tokens y animación.

CHECKLIST: cada componente existe una sola vez · usa solo tokens · se ve bien en claro y oscuro · ningún color es el único indicador · todas las animaciones usan los tokens · overlays cierran con ESC y devuelven el foco · la galería muestra todos los estados.


prompt 3:

Continúa la app Angular + Tailwind + GSAP. Ya existen:
- Fase A: ProjectContextService (proyecto, cliente, contrato, modalidad, rol), rutas /projects/:id/**, panel contextual, PageHeader, Tabs y las 5 plantillas (Lista, Detalle, Asistente, Dashboard, Configuración).
- Fase B: StatusBadge, UserChip, UserStamp, DateField, HoursBar, SlaIndicator, BalanceMeter, ChannelTag, VersionTag, ApprovalStamp, EvidenceList, ActivityTimeline, AlertBanner, AlertBadge, DataTable, Drawer, ConfirmDialog, ToastService, EmptyState, ErrorState, Skeleton.
- Base: tokens claro/oscuro, iconos rellenos, AnimationService y directivas (appEnter, appStagger, appCollapse, appFloat), Card, KpiCard, Modal, Dropdown, Tooltip, charts transparentes.
NO modifiques ni dupliques nada de eso: reutilízalo. Si necesitas algo que no existe, créalo en shared/ui siguiendo las mismas reglas.

OBJETIVO DE ESTA FASE (C): construir el contenido real de 3 secciones del proyecto: RESUMEN, CONTRATO Y HORAS y REQUERIMIENTOS (lista + detalle). Servicios con signals y datos mock en memoria, preparados para sustituir por API.

=====================================
1. REGLAS QUE APLICAN A TODO LO DE ESTA FASE
=====================================
- Cada pantalla usa su plantilla de la Fase A, con UNA sola acción principal en el PageHeader.
- Bloque estándar de datos siempre con los mismos componentes: estado (StatusBadge), creado/modificado por (UserStamp), responsable (UserChip), fechas (DateField), tiempos (HoursBar), SLA (SlaIndicator), alertas (AlertBanner), saldo (BalanceMeter).
- Gráficos transparentes con acento (opacidad 10–30%, trazos finos, sin rejillas pesadas), leyendo colores de variables CSS.
- Espaciado de 4px, contenedor centrado 1440px, gap 20px, cards con padding 24px, texto a la izquierda y números a la derecha con tabular-nums, todo centrado verticalmente.
- Animaciones solo con tokens: fast 0.15s · base 0.3s · slow 0.5s · stagger 0.05s · distancia 12px · entrada power3.out · salida power2.in (≈70%). Sin bounce/elastic/back. prefers-reduced-motion respetado.
- Cada pantalla incluye estados de carga (Skeleton), vacío (EmptyState) y error (ErrorState).
- Permisos por rol: lo no permitido se OCULTA. El cliente nunca ve costos internos, márgenes ni conversaciones privadas.

=====================================
2. SECCIÓN: RESUMEN (/projects/:id/summary) — plantilla DASHBOARD
=====================================
PageHeader: título "Resumen", subtítulo con cliente y modalidad; acción principal según rol (ej. "Nuevo requerimiento").

Orden vertical del contenido:
a) AlertBanner de alertas activas (máx. 2 visibles, el resto en "Ver todas (N)").

b) TARJETA ANCHA "Fases del proyecto" (primera, 12 columnas) — línea de tiempo:
   - Componente <app-phase-timeline> con N puntos (los que se definieron al crear el proyecto), alineados en horizontal y distribuidos de forma uniforme; en móvil pasa a vertical.
   - Cada punto: nombre de la fase debajo, fechas inicio–fin, y estado: completada (check relleno color éxito), en curso (punto acento grande con halo y pulso suave), pendiente (punto gris vacío).
   - La línea entre puntos se rellena con el acento hasta la fase en curso; el resto en gris tenue.
   - Al hacer clic en una fase se abre un Popover con: fechas, % de avance, requerimientos asociados y responsable.
   - Si la modalidad es precio fijo, mostrar marcadores de hitos de pago sobre la línea.
   - Encabezado de la card: icono relleno + "Fases del proyecto" y a la derecha "Fase 3 de 5 · 62 % avance".
   - Animación: la línea se dibuja con strokeDashoffset (slow), los puntos aparecen en cascada (stagger 0.05s) y el punto en curso pulsa suave (scale 1→1.15, loop lento, desactivado con reduced-motion).

c) FILA DE KPIs (4–6 KpiCard, adaptados a la modalidad):
   Comunes: Avance %, Tickets activos, SLA cumplidos %, Bloqueados, Tiempo medio de resolución.
   Bolsa de horas: Saldo disponible. Precio fijo: Margen (oculto para cliente). Soporte mensual: Incidentes del mes.
   Cada KPI: icono relleno en cuadrito, número grande semibold, etiqueta pequeña gris y variación con flecha y color (↑ verde / ↓ rojo). Contadores suben animados hasta su valor.

d) BENTO DE GRÁFICOS (12 columnas, tarjetas de distintos tamaños):
   - BalanceMeter radial (si hay bolsa) o avance de hitos (precio fijo).
   - SegmentedProgress de avance general.
   - Línea de horas estimadas vs reales por semana con punto resaltado y tooltip oscuro flotante.
   - HoursBar "Estimado vs Real" del periodo.
   - Heatmap de actividad (cuadrícula de celdas con intensidad).
   - Distribución de requerimientos por estado (barras horizontales transparentes).
   - PeopleList del equipo (avatar, nombre, cargo, menú "...").
   - Actividad reciente (ActivityTimeline con los últimos 6 eventos).
   Todas las cards entran en cascada (appStagger) y los gráficos se dibujan al entrar (barras crecen desde 0, radial se rellena, líneas con strokeDashoffset).

=====================================
3. SECCIÓN: CONTRATO Y HORAS (/projects/:id/contract) — plantilla DETALLE
=====================================
PageHeader: título "Contrato", StatusBadge (vigente / por vencer / vencido), VersionTag; acción principal "Registrar adenda" (solo Gerente de servicio, Comercial, Admin).
Pestañas: Condiciones · Saldos y consumo · Adendas.

Panel lateral derecho (4 col): cliente (nombre, tipo empresa/personal, email, teléfono), modalidad (tag), vigencia (DateField inicio y fin con días restantes), creado/modificado por (UserStamp), alertas contractuales.

Pestaña CONDICIONES:
- Card "Modalidad y vigencia" (descripción de cómo se controla y cómo se cobra según la modalidad).
- Tabla de tarifas por rol (oculta para roles cliente).
- Reglas de excedente: horas adicionales como interno / requiere autorización / facturable (selector de solo lectura aquí).
- SLA por prioridad (tabla: prioridad, tiempo de respuesta, tiempo de resolución).
- Umbrales de alerta (ej. aviso al 80 % de la bolsa) en lectura.

Pestaña SALDOS Y CONSUMO:
- BalanceMeter grande con los TRES saldos separados (contratadas, reservadas, consumidas) y disponible.
- Gráfico de consumo mensual (barras transparentes con acento) y proyección de agotamiento.
- Tabla de consumos por requerimiento: código, horas reales, aprobadas, facturables. Las tres columnas SIEMPRE separadas: horas reales ≠ aprobadas ≠ facturables.

Pestaña ADENDAS:
- ActivityTimeline de versiones del contrato (v1, v2…) con qué cambió (valor anterior → nuevo), quién y cuándo, con ApprovalStamp.

Modal/Asistente "Registrar adenda" (plantilla Asistente en Modal grande, 3 pasos): 1) Qué cambia (horas, vigencia, tarifa, alcance) → 2) Detalle y justificación → 3) Resumen y confirmar. Al confirmar: nueva VersionTag, Toast de éxito y registro en historial. Nunca se sobrescribe la versión anterior.

=====================================
4. SECCIÓN: REQUERIMIENTOS — LISTA (/projects/:id/requirements) — plantilla LISTA
=====================================
PageHeader: título "Requerimientos", acción principal "Nuevo requerimiento".
- Barra de filtros: chips guardados (Todos · Mis tickets · Vencen esta semana · Pendientes de aprobación), filtro por canal (Correo · Portal · Manual · API), por tipo y por prioridad, y búsqueda. Los filtros se conservan al volver desde el detalle (guardar en servicio/URL).
- Toggle Tabla / Kanban en el encabezado de la card.
- TABLA (DataTable): Código · Título · Tipo · ChannelTag · Prioridad · Responsable (UserChip) · Estimado vs Real (HoursBar compacta) · SlaIndicator · StatusBadge · menú "...".
  Tipos: incidencia, bug, soporte, mejora, nuevo desarrollo, cambio de alcance, consulta técnica, mantenimiento.
- KANBAN: columnas por estado del workflow (Recibido, En análisis, Estimado, Aprobado, En desarrollo, En QA, Entregado, Conformidad). Tarjetas con código, título, ChannelTag, prioridad, UserChip y SlaIndicator. Arrastrar y soltar con CDK; al soltar la tarjeta se asienta con power2.inOut (base) y la columna destino se resalta con borde acento; si la transición no está permitida, la tarjeta vuelve a su sitio y sale un Toast explicando por qué.
- Clic en fila o tarjeta → DRAWER (720px) de vista rápida: título, StatusBadge, descripción, bloque de datos estándar, HoursBar, última actividad y botón "Abrir detalle" (navega a /requirements/:reqId). El Drawer usa la animación del sistema (fondo fade, panel fade + translateX 24px→0).
- Acciones en lote (al seleccionar filas): Asignar responsable, Cambiar prioridad, Exportar.
- Menú "..." por fila: Abrir, Asignar, Cambiar estado, Eliminar (con ConfirmDialog que resume el efecto).

MODAL/ASISTENTE "Nuevo requerimiento" (3 pasos, Modal grande 640px):
1) Datos: título, descripción, canal real (Correo/Portal/Manual/API), adjuntar evidencias, solicitante.
2) Clasificación y prioridad: tipo, impacto, urgencia, sistema afectado, ambiente, criterios de aceptación.
3) Revisión: resumen de todo, responsable sugerido y botón "Crear requerimiento".
Validación en línea, aviso de cambios sin guardar al cerrar, indicador de pasos numerados. Al crear: cierra con la animación estándar, Toast de éxito, la nueva fila entra con fade + translateY y se resalta 1 s con color acento suave.

=====================================
5. SECCIÓN: DETALLE DE REQUERIMIENTO (/projects/:id/requirements/:reqId) — plantilla DETALLE
=====================================
PageHeader: breadcrumb Proyectos > ERP Corporativo > Requerimientos > REQ-2026-0148; título con código + título; StatusBadge, SlaIndicator, UserChip del responsable, VersionTag de la estimación vigente; acción principal que cambia según el estado (ej. "Solicitar aprobación" cuando está estimado, "Enviar a QA" cuando está en desarrollo) y menú "..." con acciones secundarias.

Pestañas (9): Resumen · Actividades · Estimaciones · Horas · Desarrollo · Calidad · Entregas · Comunicaciones · Auditoría.
Esta fase implementa en detalle SOLO la pestaña Resumen y deja las otras 8 como contenedores con EmptyState "Disponible en la siguiente fase" (se completan en la Fase D/E), pero con la navegación por pestañas y su animación ya funcionando.

Pestaña RESUMEN (columna principal):
- AlertBanner de alertas de este requerimiento.
- Card "Descripción y alcance" (texto, criterios de aceptación como checklist).
- Card "Control de esfuerzo": estimadas / ejecutadas / desviación con HoursBar grande y KPIs pequeños (8 h · 6.5 h · -19 %).
- Card "Línea de vida del requerimiento": los 11 pasos del flujo (Recepción, Análisis, Estimación, Aprobación, Planificación, Ejecución, Validación técnica, Entrega, Conformidad, Liquidación, Facturación) como timeline compacta mostrando en cuál va; mismos estados visuales que la línea de fases (completada, en curso, pendiente).
- Card "Trazabilidad técnica" con EvidenceList: rama fix/REQ-2026-0148, 3 commits, PR #248, pruebas unitarias aprobadas.
- Card "Historial de actividades" con ActivityTimeline.

Panel lateral derecho (siempre en el mismo lugar): tipo, prioridad, origen (ChannelTag), cliente, proyecto, contrato, responsable, creado por y modificado por (UserStamp), fechas clave (recepción, aprobación, objetivo, entrega, conformidad) con DateField, saldo de bolsa (BalanceMeter compacto), ApprovalStamp de la última aprobación. En <1280px el panel pasa a una pestaña extra.

=====================================
6. DATOS MOCK
=====================================
Proyecto "ERP Corporativo", cliente "Empresa ABC", contrato Bolsa de horas: 200 h contratadas, 40 reservadas, 118 consumidas, 42 disponibles; vigencia 01/07/2026–30/06/2027; 2 adendas (v1 y v2). 5 fases con la 3ª en curso. 12 requerimientos (REQ-2026-0140 a REQ-2026-0152) con mezcla de canales, tipos, prioridades y estados; REQ-2026-0148 "Corrección de módulo de facturación" (Bug, Alta, correo, 8 h estimadas, 6.5 h reales, En desarrollo). 6 miembros con distintos roles. 3 alertas activas: SLA en riesgo, bolsa bajo umbral (80 %), estimación pendiente de aprobación.

=====================================
7. ENTREGABLES DE LA FASE C
=====================================
- PhaseTimelineComponent y las pantallas Resumen, Contrato (3 pestañas), Requerimientos (tabla + Kanban + Drawer + Asistente) y Detalle de requerimiento (pestaña Resumen completa, las demás como placeholders).
- Servicios con signals y datos mock: ContractService, RequirementsService, ProjectSummaryService.
- Filtros persistentes entre lista y detalle.
- Código completo, tipado estricto, comentado donde se apliquen tokens y animaciones.

CHECKLIST: usa plantilla y PageHeader con una sola acción principal · la línea de fases se dibuja y resalta la fase en curso · los tres saldos y las tres clases de horas están siempre separados · Kanban y tabla comparten los mismos datos y filtros · Drawer, Modal y ConfirmDialog usan la animación estándar · todo se ve igual de pulido en claro y oscuro · estados de carga/vacío/error presentes · alineación y espaciado en múltiplos de 4px.

Prompt 4:

Continúa la app Angular + Tailwind + GSAP. Ya existen:
- Fase A: ProjectContextService, rutas /projects/:id/**, panel contextual, PageHeader, Tabs y las 5 plantillas (Lista, Detalle, Asistente, Dashboard, Configuración).
- Fase B: StatusBadge, UserChip, UserStamp, DateField, HoursBar, SlaIndicator, BalanceMeter, ChannelTag, VersionTag, ApprovalStamp, EvidenceList, ActivityTimeline, AlertBanner, AlertBadge, DataTable, Drawer, ConfirmDialog, ToastService, EmptyState, ErrorState, Skeleton.
- Fase C: Resumen, Contrato y horas, Requerimientos (tabla + Kanban + Drawer + Asistente) y Detalle de requerimiento (solo pestaña Resumen completa; las demás como placeholders).
- Base: tokens claro/oscuro, iconos rellenos, AnimationService y directivas (appEnter, appStagger, appCollapse, appFloat), Card, KpiCard, Modal, Dropdown, Tooltip, charts transparentes.
NO modifiques ni dupliques nada de eso: reutilízalo. Si falta algo, créalo en shared/ui con las mismas reglas.

OBJETIVO DE ESTA FASE (D): construir 5 secciones operativas del proyecto: ESTIMACIONES, HORAS, DESARROLLO, CALIDAD y ENTREGAS, y además completar en el Detalle de requerimiento las pestañas Actividades, Estimaciones, Horas, Desarrollo, Calidad y Entregas. Datos mock con servicios basados en signals.

=====================================
1. REGLAS COMUNES
=====================================
- Cada sección usa la plantilla LISTA de la Fase A (filtros → tabla → acciones en lote → paginación; clic en fila abre Drawer) con UNA sola acción principal en el PageHeader.
- Reutilización: cada sección se construye como componente independiente que acepta un input opcional reqId. En /projects/:id/<sección> muestra todos los registros del proyecto; dentro de la pestaña del detalle de requerimiento muestra solo los de ese reqId, sin duplicar código.
- Bloque estándar de datos con los mismos componentes de siempre (StatusBadge, UserStamp, UserChip, DateField, HoursBar, SlaIndicator, ApprovalStamp, EvidenceList).
- Reglas de negocio visibles en la interfaz:
  · Horas reales ≠ aprobadas ≠ facturables: siempre columnas y KPIs separados.
  · Un cambio de alcance crea una NUEVA versión de estimación; nunca se sobrescribe.
  · Un commit es evidencia técnica, no prueba de horas trabajadas.
  · Un ticket no está entregado solo por estar fusionado: requiere despliegue y evidencias.
  · Cada observación del cliente se clasifica: defecto dentro de alcance vs nueva solicitud facturable.
- Permisos por rol: lo no permitido se OCULTA. El cliente no ve costos internos, tarifas, márgenes ni conversaciones privadas.
- Espaciado de 4px, contenedor centrado 1440px, gap 20px, cards con padding 24px, texto a la izquierda, números y horas a la derecha con tabular-nums, filas de 52px (cómoda) / 40px (compacta), todo centrado verticalmente.
- Animaciones solo con tokens: fast 0.15s · base 0.3s · slow 0.5s · stagger 0.05s · distancia 12px · entrada power3.out · salida power2.in (≈70%). Sin bounce/elastic/back. Respetar prefers-reduced-motion. Cambio de sección: salida 150ms, entrada 200ms. Stagger de filas solo en las primeras 12.
- Estados de carga (Skeleton), vacío (EmptyState con botón para crear el primer registro) y error (ErrorState con reintentar) en todas las pantallas.

=====================================
2. ESTIMACIONES (/projects/:id/estimates)
=====================================
PageHeader: "Estimaciones"; acción principal "Nueva estimación" (Líder técnico, Desarrollador, Gerente).
Filtros guardados: Todas · Pendientes de aprobación · Aprobadas · Rechazadas · Mías.
Tabla: Requerimiento (código + título) · VersionTag (v1, v2…) · Horas totales · Desglose resumido (análisis/desarrollo/pruebas/despliegue/documentación como mini barra segmentada) · Estado (Borrador, Pendiente de aprobación, Aprobada, Rechazada) · Estimado por (UserChip) · Fecha (DateField) · menú "...".
KPIs superiores: Pendientes de aprobación · Horas pendientes de aprobar · Horas aprobadas del mes · Saldo disponible tras reservas (BalanceMeter compacto).
Drawer (720px) de detalle de estimación:
- Cabecera con código, VersionTag, StatusBadge.
- Desglose de horas por fase en tabla editable (solo en Borrador).
- Selector de versión y vista de DIFERENCIAS entre versiones (campo, valor anterior → valor nuevo, resaltado verde/rojo con icono).
- Justificación del cambio, fecha prevista, impacto en saldo de bolsa (antes → después).
- ApprovalStamp con quién/cuándo/qué versión.
- Pie fijo con acciones según rol:
  · Estimador: "Enviar a aprobación".
  · Cliente aprobador / Comercial: "Aprobar" y "Pedir cambios".
Modal de "Pedir cambios" (480px): textarea obligatorio + confirmar. Modal de "Aprobar": resumen del efecto ("Se reservarán 8 h de la bolsa") antes de confirmar.
Asistente "Nueva estimación" (Modal grande, 3 pasos): 1) Requerimiento y alcance → 2) Desglose de horas y fecha prevista → 3) Resumen y confirmar. Si ya existe una estimación aprobada para ese requerimiento, crea v+1 automáticamente y lo indica.
Animaciones: al aprobar, el ApprovalStamp aparece con fade + scale 0.98→1 (sin rebote), la fila cambia de StatusBadge con cross-fade (fast) y el BalanceMeter anima del valor anterior al nuevo (base).

=====================================
3. HORAS (/projects/:id/hours)
=====================================
PageHeader: "Horas"; acción principal "Registrar horas" (Modal).
KPIs superiores (cuatro, siempre separados): Registradas · Aprobadas · Facturables · Pendientes de validar.
Filtros: periodo (mes actual por defecto), desarrollador, requerimiento, estado de validación, facturable sí/no.
Tabla (DataTable): Fecha (DateField) · Desarrollador (UserChip) · Requerimiento · Actividad · Horas (alineadas a la derecha) · Estado de validación (Pendiente, Validada, Rechazada) · Facturable (tag sí/no/requiere autorización) · menú "...".
Acciones en lote al seleccionar filas: "Validar" y "Rechazar" (solo Líder técnico/Gerente), con ConfirmDialog que resume el efecto (N registros, X horas).
Totales al pie de la tabla (suma de horas visibles).
Registro de horas:
- Modal "Registrar horas" (480px): requerimiento (selector con búsqueda), actividad, fecha, horas o rango inicio–fin, nota y evidencia opcional.
- Cronómetro: widget flotante inferior-derecho con tiempo corriendo, botones Pausar/Detener; al detener abre el Modal precargado. Aparece/desaparece con la animación estándar (fade + translateY 12).
Gráfico lateral o superior: horas por categoría (desarrollo evolutivo, correcciones, soporte) en barras horizontales transparentes y comparativa estimado vs real por requerimiento (HoursBar).
Nota visible: "Un commit sirve como evidencia, no demuestra por sí mismo las horas trabajadas."
Animaciones: contadores de KPIs suben animados; al validar en lote, las filas cambian de StatusBadge con cross-fade y los KPIs se actualizan animados.

=====================================
4. DESARROLLO (/projects/:id/development)
=====================================
PageHeader: "Desarrollo"; acción principal "Vincular repositorio" (Modal) — solo Admin/Líder técnico.
Cabecera de estado de integración: Card con los conectores del proyecto (GitHub/GitLab) como chips con estado "Sincronizado hace X min" (verde) / "Error de sincronización" (rojo) y botón "Sincronizar ahora".
Tabla agrupable por requerimiento: Requerimiento · Repositorio · Rama (monoespaciada) · Commits (n) · PR/MR (#248 + estado) · Pipeline (StatusBadge: éxito/fallo/en curso) · Autor (UserChip) · Release que lo contiene (VersionTag) · última actividad.
Drawer de detalle de un requerimiento técnico: EvidenceList con commits (hash corto, mensaje, autor, fecha, archivos cambiados), PR/MR con estado de revisión, pipelines y release asociada. Enlace externo a cada elemento.
Estados: sin repositorio vinculado → EmptyState con botón "Vincular repositorio".
Regla visible: el estado "fusionado" no equivale a "entregado"; mostrar un hint con enlace a la sección Entregas.
Animaciones: al sincronizar, el icono gira suave (solo mientras carga, desactivado con reduced-motion) y la hora de sincronización hace cross-fade; los pipelines en curso muestran barra de progreso indeterminada discreta.

=====================================
5. CALIDAD (/projects/:id/quality)
=====================================
PageHeader: "Calidad"; acción principal "Nueva observación" (Modal).
Pestañas internas (Tabs): Casos de prueba · Defectos · Observaciones del cliente.
KPIs superiores: Casos ejecutados % · Defectos abiertos · Reaperturas · Observaciones pendientes.
- Casos de prueba: tabla con código, caso, requerimiento, resultado (Aprobado/Fallido/Pendiente con StatusBadge), ejecutado por, fecha, evidencias.
- Defectos: tabla con severidad, requerimiento, estado, reaperturas (contador, ámbar si es alto), responsable. Los bloqueantes muestran AlertBanner crítico: "Intento de entrega con defectos bloqueantes".
- Observaciones del cliente: tabla con requerimiento original vinculado, texto, autor, fecha y CLASIFICACIÓN: "Defecto dentro de alcance" o "Nueva solicitud facturable". Quien clasifica (Líder técnico/Comercial) lo hace desde el Drawer con selector y justificación; si es nueva solicitud, botón "Crear requerimiento" que abre el Asistente de la Fase C precargado.
Modal "Nueva observación" (560px): requerimiento vinculado (obligatorio), descripción, evidencias adjuntas y severidad.
Drawer de detalle: descripción, EvidenceList, historial (ActivityTimeline), vínculo al requerimiento original y acciones según rol.
Animaciones: al reabrir un defecto, el contador de reaperturas hace cross-fade y la fila se resalta 1 s en ámbar suave; cambios de clasificación con cross-fade del tag.

=====================================
6. ENTREGAS (/projects/:id/deliveries)
=====================================
PageHeader: "Entregas"; acción principal "Nueva entrega / release" (Asistente en Modal).
Vista principal: línea de versiones vertical (ActivityTimeline ampliada), cada release como Card con VersionTag, fecha, responsable (UserChip), requerimientos incluidos (lista de chips con código) y estado por ambiente.
Selector de ambiente en la parte superior de cada release: tres pasos conectados Desarrollo → QA → Producción, con estado (pendiente, desplegado, fallido, revertido) y fecha en cada uno. Mismo lenguaje visual que la línea de fases.
Checklist de despliegue (casillas) con progreso (SegmentedProgress) y campo de plan de rollback (obligatorio para pasar a Producción). Se pliega/despliega con appCollapse.
Regla: no se puede marcar "Entregado" un requerimiento sin despliegue y evidencias adjuntas; si faltan, el botón queda oculto y aparece un hint con lo que falta.
Acciones: "Registrar despliegue" (Modal con ambiente, fecha, evidencias), "Revertir" (ConfirmDialog con resumen del efecto).
Asistente "Nueva release" (3 pasos): 1) Versión y requerimientos incluidos → 2) Ambientes, responsable y checklist → 3) Resumen y confirmar.
Animaciones: al desplegar un ambiente, el paso correspondiente se rellena (línea con strokeDashoffset, base) y el StatusBadge cambia con cross-fade; las cards de release entran en cascada.

=====================================
7. PESTAÑAS DEL DETALLE DE REQUERIMIENTO (completar)
=====================================
En /projects/:id/requirements/:reqId implementa estas pestañas reutilizando los componentes de arriba con reqId:
- Actividades: lista de tareas y subtareas con estado, responsable (UserChip), esfuerzo y evidencia; casilla para completar y barra de progreso (SegmentedProgress). Un ticket puede tener subtareas, varios desarrolladores y varias sesiones de trabajo. Acción: "Nueva actividad" (Modal pequeño).
- Estimaciones: versiones de ESA estimación con diferencias y aprobaciones.
- Horas: timesheet de ese requerimiento con HoursBar grande (estimado vs real vs aprobado vs facturable).
- Desarrollo: rama, commits, PR/MR y pipelines de ese requerimiento.
- Calidad: pruebas, defectos y observaciones de ese requerimiento.
- Entregas: releases que lo incluyen y checklist.
Las pestañas Comunicaciones y Auditoría siguen como placeholders (Fase E). Mantener la animación de cambio de pestaña (cross-fade 150/200ms + indicador deslizante).

=====================================
8. DATOS MOCK
=====================================
Reutiliza el proyecto "ERP Corporativo" y los 12 requerimientos de la Fase C. Añade: 10 estimaciones (REQ-0148 con v1 aprobada y v2 pendiente por cambio de alcance), 40 registros de horas de 4 desarrolladores con mezcla de estados y facturables, 2 repositorios (GitLab y GitHub) con 25 commits y 4 PR/MR, 15 casos de prueba, 5 defectos (1 bloqueante, 1 reabierto 3 veces), 4 observaciones del cliente (2 clasificadas) y 3 releases con sus ambientes.

=====================================
9. ENTREGABLES DE LA FASE D
=====================================
- Pantallas Estimaciones, Horas, Desarrollo, Calidad (3 pestañas) y Entregas, con sus Drawers, Modales y Asistentes.
- Widget de cronómetro flotante.
- Servicios con signals y datos mock: EstimatesService, TimesheetService, DevelopmentService, QualityService, ReleasesService.
- Pestañas del Detalle de requerimiento completadas (6 de 9).
- Código completo, tipado estricto, comentado donde se apliquen tokens y animaciones.

CHECKLIST: cada sección usa la plantilla LISTA y una sola acción principal · horas reales/aprobadas/facturables siempre separadas · las estimaciones versionan sin sobrescribir · Drawer, Modal y ConfirmDialog usan la animación estándar · las secciones se reutilizan con reqId sin duplicar código · reglas de negocio (commit≠horas, fusionado≠entregado, observación clasificada) visibles · permisos ocultan lo no permitido · estados de carga/vacío/error presentes · claro y oscuro pulidos · espaciado en múltiplos de 4px.

prompt 5:

Continúa la app Angular + Tailwind + GSAP. Ya existen:
- Fase A: ProjectContextService, rutas /projects/:id/**, panel contextual, PageHeader, Tabs y las 5 plantillas (Lista, Detalle, Asistente, Dashboard, Configuración).
- Fase B: StatusBadge, UserChip, UserStamp, DateField, HoursBar, SlaIndicator, BalanceMeter, ChannelTag, VersionTag, ApprovalStamp, EvidenceList, ActivityTimeline, AlertBanner, AlertBadge, DataTable, Drawer, ConfirmDialog (con confirmación fuerte), ToastService, EmptyState, ErrorState, Skeleton.
- Fase C: Resumen, Contrato y horas, Requerimientos y Detalle de requerimiento.
- Fase D: Estimaciones, Horas, Desarrollo, Calidad, Entregas y 6 de las 9 pestañas del Detalle (faltan Comunicaciones y Auditoría).
- Base: tokens claro/oscuro, iconos rellenos, AnimationService y directivas (appEnter, appStagger, appCollapse, appFloat), Card, KpiCard, Modal, Dropdown, Tooltip, charts transparentes.
NO modifiques ni dupliques nada de eso: reutilízalo. Si falta algo, créalo en shared/ui con las mismas reglas.

OBJETIVO DE ESTA FASE (E): construir CONFORMIDADES E INFORMES, ARCHIVOS, COMUNICACIONES, MIEMBROS, AUDITORÍA y CONFIGURACIÓN del proyecto, completar las pestañas Comunicaciones y Auditoría del Detalle de requerimiento, y hacer un repaso final de coherencia de toda la app. Datos mock con servicios basados en signals.

=====================================
1. REGLAS COMUNES
=====================================
- Cada sección usa su plantilla de la Fase A (Lista, Asistente, Configuración) con UNA sola acción principal en el PageHeader.
- Comunicaciones y Auditoría se construyen como componentes reutilizables con un input opcional reqId: en /projects/:id/<sección> muestran todo el proyecto y en el Detalle de requerimiento solo lo de ese reqId, sin duplicar código.
- Reglas de negocio visibles:
  · Auditoría completa: ninguna modificación importante de horas, estimaciones, aprobaciones o conformidades pierde su valor anterior.
  · Bloqueo de periodos: tras el cierre mensual, los ajustes se hacen solo mediante regularizaciones trazables.
  · Historial inalterable de quién aprobó, qué aprobó, cuándo y qué versión del informe.
  · Seguridad multiempresa: el cliente solo ve lo suyo.
- Permisos por rol: lo no permitido se OCULTA. Facturación solo visible para Finanzas, Comercial, Gerente y Admin. El cliente no ve costos internos, márgenes ni conversaciones internas.
- Espaciado de 4px, contenedor centrado 1440px, gap 20px, cards con padding 24px, texto a la izquierda, números a la derecha con tabular-nums, filas de 52px (cómoda) / 40px (compacta), todo centrado verticalmente.
- Animaciones solo con tokens: fast 0.15s · base 0.3s · slow 0.5s · stagger 0.05s · distancia 12px · entrada power3.out · salida power2.in (≈70%). Sin bounce/elastic/back. Respetar prefers-reduced-motion. Cambio de sección: salida 150ms, entrada 200ms.
- Estados de carga (Skeleton), vacío (EmptyState con botón para crear el primer registro) y error (ErrorState con reintentar) en todas las pantallas.

=====================================
2. CONFORMIDADES E INFORMES (/projects/:id/closing)
=====================================
PageHeader: "Conformidades e informes"; acción principal "Iniciar corte mensual" (Gerente, Líder técnico, Comercial).
Pestañas: Cortes e informes · Conformidades · Facturación (solo roles autorizados).

Pestaña CORTES E INFORMES (plantilla LISTA):
- Tabla por periodo: Periodo (Octubre 2026) · Versión del informe (VersionTag) · Solicitudes recibidas/atendidas · Horas registradas/aprobadas · Estado (Abierto, En validación, Enviado al cliente, Conformidad parcial, Conformado, Cerrado) · menú "...".
- Clic en una fila abre el INFORME en un Drawer ancho (720px):
  · Cabecera con periodo, cliente, contrato, VersionTag y StatusBadge.
  · KPIs: solicitudes recibidas · atendidas · pendientes · horas registradas · horas aprobadas.
  · Gráfico radial transparente: distribución de horas por categoría (desarrollo evolutivo, correcciones, soporte técnico).
  · Tabla de detalle de tickets con horas reales, aprobadas y facturables SIEMPRE separadas.
  · Evidencias (EvidenceList: Git, pruebas, entregables).
  · Botones: "Exportar PDF", "Exportar Excel", y según estado "Enviar al cliente".

ASISTENTE "Corte mensual" (plantilla Asistente en Modal grande, 5 pasos):
1) Preparar corte: elegir periodo; el sistema lista tickets y horas elegibles.
2) Validación técnica: el Líder técnico revisa horas pendientes (las no validadas se marcan con AlertBanner ámbar).
3) Revisión comercial: condiciones contractuales, excedentes y bolsa (BalanceMeter antes → después).
4) Generar informe: vista previa del informe v1.
5) Enviar al cliente: resumen del efecto y confirmación.
Al confirmar el último paso: ConfirmDialog con resumen ("Se bloqueará el periodo de Octubre 2026 y se enviará el informe v1 a Empresa ABC"). Después del envío el periodo queda BLOQUEADO (icono de candado relleno + tooltip explicativo); los ajustes solo se hacen desde "Regularización" (Modal con motivo obligatorio y registro trazable).

Pestaña CONFORMIDADES:
- Lista de conformidades emitidas y pendientes: informe, versión, estado, ApprovalStamp (quién, cuándo, versión).
- Vista del cliente aprobador (rol Cliente aprobador) en Drawer: resumen del informe y requerimientos con casilla Aceptar/Observar por cada uno.
  · Conformidad TOTAL: botón "Aceptar informe completo".
  · Conformidad PARCIAL: si observa algunos requerimientos, el resto se acepta y el sistema indica que solo se bloquea el cobro de los observados, no el de todo el servicio.
  · Modal de observación (480px): requerimiento, comentario obligatorio y evidencia opcional.
- Al aceptar se genera el ACTA DE CONFORMIDAD (vista previa descargable en PDF) con fecha, usuario y versión del informe aceptado, y se habilita la facturación.
- Alerta "Conformidad pendiente después del corte mensual" si pasan N días (umbral configurable).

Pestaña FACTURACIÓN (Finanzas, Comercial, Gerente, Admin):
- Lista de facturas: número, periodo, monto, vencimiento (DateField con color si vence pronto), estado de cobro (Pendiente, Emitida, Pagada, Vencida) y informe vinculado.
- Acción: "Registrar factura" (Modal: número, monto, fecha de emisión, vencimiento) y "Marcar como pagada" (ConfirmDialog con resumen).
- KPIs: facturado del periodo · pendiente de cobro · vencido.
- Trazabilidad visible de extremo a extremo: correo original → ticket → horas → conformidad → factura → pago (ActivityTimeline compacta por requerimiento seleccionado).

Animaciones: pasos del asistente con cross-fade y el indicador de pasos rellenándose (base); al emitir la conformidad el ApprovalStamp aparece con fade + scale 0.98→1 (sin rebote); al bloquear el periodo el candado aparece con fade y la fila cambia de StatusBadge con cross-fade; gráficos del informe se dibujan al abrir el Drawer.

=====================================
3. ARCHIVOS (/projects/:id/files)
=====================================
PageHeader: "Archivos"; acción principal "Subir archivo".
Filtros: tipo (documento, imagen, log, contrato, entregable) y origen (adjunto, evidencia, entregable), búsqueda y requerimiento vinculado.
Vista alternable Lista / Cuadrícula (toggle). Lista: icono por tipo, nombre, tamaño, subido por (UserStamp), fecha, vínculo (chip del requerimiento), menú "...". Cuadrícula: tarjetas con vista previa para imágenes.
Subida: zona de arrastrar y soltar dentro de un Modal (560px) con barra de progreso por archivo (SegmentedProgress) y validación de tamaño/tipo en línea.
Drawer de detalle: vista previa, metadatos, versiones del archivo, requerimientos donde se usa y acciones (Descargar, Reemplazar, Eliminar con ConfirmDialog).
Animaciones: al soltar un archivo, aparece en la lista con fade + translateY 12 y se resalta 1 s; al eliminar, la fila colapsa (height + fade) antes de quitarse del DOM.

=====================================
4. COMUNICACIONES (/projects/:id/communications y pestaña del Detalle)
=====================================
PageHeader: "Comunicaciones"; acción principal "Nuevo mensaje".
Hilo unificado cronológico por requerimiento que mezcla: correos, comentarios y notificaciones del sistema. Cada ítem muestra ChannelTag, autor (UserChip), fecha (DateField) y contenido; los correos conservan remitente, asunto, fecha y adjuntos originales (EvidenceList) y se pueden ver en su formato original en un Drawer.
Dos tipos de comentario: "Visible para el cliente" y "Interno" (este último con candado y fondo diferenciado; OCULTO para roles cliente).
Compositor al pie: textarea, adjuntar archivo, selector visible/interno, menciones @usuario con Popover y botón "Enviar". Atajo Ctrl+Enter.
Lista general (ruta de sección): tabla de hilos con requerimiento, último mensaje, participantes, no leídos (AlertBadge) y fecha.
Animaciones: mensajes nuevos entran con fade + translateY 12; el hilo hace scroll suave al final (power2.inOut); contador de no leídos con cross-fade.

=====================================
5. MIEMBROS (/projects/:id/members)
=====================================
PageHeader: "Miembros"; acción principal "Añadir miembro" (Modal 480px: buscar usuario, rol dentro del proyecto, permisos por defecto del rol).
Vista PeopleList ampliada en Card o tabla: avatar, nombre, cargo, rol en el proyecto (tag), carga de trabajo (horas de la semana con HoursBar compacta), requerimientos asignados y menú "..." (Cambiar rol, Ver actividad, Quitar del proyecto con ConfirmDialog que resume el efecto: "Sus N requerimientos asignados quedarán sin responsable").
Bloques separados: "Equipo interno" y "Cliente" (contactos del cliente con rol Solicitante/Aprobador).
Si el rol actual no puede gestionar miembros, ocultar acciones.
Animaciones: al añadir, la fila entra con fade + translateY y se resalta 1 s; al quitar, colapsa antes de eliminarse.

=====================================
6. AUDITORÍA (/projects/:id/audit y pestaña del Detalle)
=====================================
PageHeader: "Auditoría"; acción secundaria "Exportar" (no hay acción principal de creación; no se puede editar el historial).
ActivityTimeline global con filtros: usuario, tipo de evento (horas, estimación, aprobación, conformidad, contrato, permisos, archivos), requerimiento y rango de fechas.
Cada evento: autor (UserChip), fecha exacta (DateField), qué cambió y el DIFF "valor anterior → valor nuevo" (anterior tachado en gris, nuevo en color). Eventos críticos (cambio de horas aprobadas, conformidad, cierre de periodo) con icono relleno destacado.
Solo lectura: sin botones de editar o eliminar en ningún caso. Paginación o scroll infinito con carga progresiva.
En el Detalle de requerimiento: misma vista filtrada por reqId.
Animaciones: ítems en cascada (stagger solo los primeros 12) y al cargar más, los nuevos entran con fade + translateY.

=====================================
7. CONFIGURACIÓN DEL PROYECTO (/projects/:id/settings) — plantilla CONFIGURACIÓN
=====================================
Lista de secciones a la izquierda (240px) y formulario a la derecha. Secciones:
1) General: nombre del proyecto, descripción, estado, fechas de inicio y fin, FASES (editar nombre y orden de las N fases del timeline, añadir o quitar fases; cambiar el número de fases actualiza la línea de tiempo del Resumen).
2) Cliente: nombre, tipo (empresa/personal), email, teléfono y contactos (Solicitante/Aprobador).
3) Modo de operación: Nativo / Integrado / Híbrido (selector con descripción) y FUENTE MAESTRA por tipo de dato (tickets, tareas, horas, código, aprobaciones, facturación): cada dato con un único sistema maestro (Delivery Hub, OpenProject, GitLab, Kimai…) y aviso si hay conflicto.
4) Integraciones: conectores GitHub/GitLab, OpenProject, Kimai, correo entrante, n8n, con estado de conexión, botón Conectar/Desconectar y última sincronización.
5) Workflow: estados del requerimiento configurables por contrato (orden, nombre, transiciones permitidas), con arrastrar y soltar para reordenar.
6) Alertas: umbrales configurables por contrato (SLA en riesgo, bolsa por agotarse %, desviación de horas %, ticket detenido N días, conformidad pendiente N días, reaperturas máximas).
7) Zona de peligro: "Eliminar proyecto" (solo Admin/Gerente).
Formulario: etiquetas arriba (12px gris), campos de 40px, gap 16px entre campos y 24px entre grupos, errores debajo con icono. Barra inferior fija "Guardar cambios / Descartar" que aparece solo cuando hay cambios (fade + translateY 12) y aviso al salir con cambios sin guardar. Al guardar: Toast y registro en Auditoría.
ELIMINAR PROYECTO: ConfirmDialog de confirmación fuerte que resume el efecto ("Se eliminará ERP Corporativo, sus N requerimientos, M registros de horas y K archivos. Esta acción no se puede deshacer") y exige escribir el nombre del proyecto para habilitar el botón rojo. Al confirmar: animación de cierre estándar, Toast y redirección a /projects.
Animaciones: cambio entre secciones de configuración con cross-fade (150/200ms); secciones plegables con appCollapse; la barra de guardado con la animación estándar.

=====================================
8. REPASO FINAL DE COHERENCIA (toda la app)
=====================================
Revisa y corrige, sin rehacer lo existente:
- Todas las pantallas usan una de las 5 plantillas y tienen UNA sola acción principal.
- Cero colores, tamaños o espacios fuera de tokens; cero animaciones fuera de los tokens (buscar valores sueltos de duration/ease).
- Todos los overlays cierran con ESC, atrapan y devuelven el foco, y avisan de cambios sin guardar.
- Todas las fechas con el mismo formato y zona America/Lima.
- Estados de carga, vacío y error presentes en cada pantalla.
- Permisos: lo no permitido está oculto en menú, acciones y datos para cada rol.
- Accesibilidad: teclado, contraste AA, etiquetas aria, color nunca como único indicador.
- Claro y oscuro igual de pulidos; transición de tema suave sin parpadeos.
- Navegación: cualquier dato frecuente a ≤3 clics; ítem activo correcto al recargar.
- Responsive: tablas con columnas prioritarias, panel lateral como pestaña, Kanban con scroll horizontal.
Entrega una lista corta de lo que corregiste.

=====================================
9. DATOS MOCK
=====================================
Reutiliza "ERP Corporativo" / "Empresa ABC". Añade: informes de Septiembre (cerrado y conformado) y Octubre 2026 (32 recibidas, 27 atendidas, 118 h registradas, 104 h aprobadas, pendiente de conformidad), 1 conformidad parcial de ejemplo, 3 facturas (pagada, emitida, vencida), 18 archivos de distintos tipos, 25 mensajes (correos, comentarios, notificaciones, algunos internos), 6 miembros del equipo y 3 contactos del cliente, 60 eventos de auditoría con diffs, y configuración completa con 5 fases, modo híbrido y 3 conectores (uno con error de sincronización).

=====================================
10. ENTREGABLES DE LA FASE E
=====================================
- Pantallas Conformidades e informes (3 pestañas + asistente de corte + informe + acta), Archivos, Comunicaciones, Miembros, Auditoría y Configuración (7 secciones), con sus Drawers, Modales y Asistentes.
- Pestañas Comunicaciones y Auditoría del Detalle de requerimiento (9 de 9 completas).
- Servicios con signals y datos mock: ClosingService, BillingService, FilesService, CommunicationsService, MembersService, AuditService, ProjectSettingsService.
- Lista de correcciones del repaso final.
- Código completo, tipado estricto, comentado donde se apliquen tokens y animaciones.

CHECKLIST: periodos cerrados bloqueados y solo ajustables por regularización · conformidad parcial no bloquea el cobro de todo · auditoría sin edición ni borrado · comentarios internos ocultos para el cliente · fuente maestra única por tipo de dato · eliminar proyecto exige escribir el nombre · una sola acción principal por pantalla · solo tokens y animaciones del sistema · claro y oscuro pulidos · espaciado en múltiplos de 4px.