# @autonexhub/react

## 12.5.0

### Minor Changes

- Va con `@autonexhub/tokens` 12.5.0, que trae los temas de marca.
- Las gráficas y las ondas de audio se vuelven a pintar al cambiar de marca (`data-brand` en `<html>`).
- Dependencias al día: `marked` 18, `wavesurfer.js` 8 y `react-image-crop` 12. Una app que configure `marked` (`marked.use`) tiene que subir también a la 18: si no, cada una usa el suyo y su configuración no llega a `SafeMarkdown`.

## 12.4.0

### Minor Changes

- Va con `@autonexhub/tokens` 12.2.0.
- `PanelBlocks`: un panel largo, por bloques que se abren, con `PanelBlock`. `variant="steps"` une con una línea los que pasan uno detrás de otro, y `variant="topics"` deja sueltos los que no tienen orden. Cerrado, un bloque dice lo que lleva puesto o lo que falta; abierto, para qué es. Una lista dentro de un bloque va en `PanelRow`, y los campos de cada fila se abren en ella.
- `SheetContent`: con `size="xl"`, un panel de 900 px, para poner los datos al lado de lo que se lee. `useWideEnough` dice si caben las dos columnas.
- `ReplyComposer`: «Responder» o «Nota» se elige dentro de la caja, y al lado pone a quién le llega y por dónde. Se le dice con `to`; `hint` queda para otra frase. Con `noReply`, «Responder» sale apagado con su motivo.
- `TimeGrid`: la cita que tiene el ratón encima lleva el borde en gris, y se amplía y se recoge poco a poco.
- `AppSidebar`: en la barra principal, el fondo va solo detrás del icono, y el nombre de la sección en la que se está, en negrita.
- `Collapsible` se abre y se cierra poco a poco, como `Accordion`, y la flecha de `Accordion` gira.
- `Table`: las filas y la cabecera son más bajas, para ver más de una vez.
- `PropSelect`: `finalFocus` puede ser una función, para decidirlo al cerrarse.

### Patch Changes

- `SortableList` y `SortableGroups`: con el teclado, una fila mucho más alta que las demás, como una abierta, ya no hace que se salte un puesto.

## 12.3.0

### Minor Changes

- `NumberInput`: un número o un importe, escrito como se lee en el resto de la app («1.250,50»). Es para usarlo en lugar del campo de números del navegador, que lee los puntos y las comas por su cuenta: «1.250» se queda en 1,25 y, con el navegador en inglés, «48,5» son 485. Con su unidad al lado, `as={InputGroupInput}`.

### Patch Changes

- `FilterBar` y `ConditionGroups`: en una condición con un número, «1.250» son mil doscientos cincuenta, y no 1,25. Con el navegador en inglés, «120,50» ya no es 12.050.

## 12.2.0

### Minor Changes

#### Componentes nuevos

- `PublicPage`: la página de quien aún no ha entrado o no tiene cuenta, como entrar, una invitación o un documento que se comparte. El logotipo arriba, el título y el formulario en una columna estrecha y, si se quiere, una imagen al lado. Sin `title`, el centro es de lo que lleve dentro.
- `EditableText`: un texto que se cambia en su sitio, también el título de una ficha. Se guarda con Intro o al salir, y Escape lo deja como estaba. Si `onSave` falla, enseña su mensaje debajo con lo escrito. Con `type="number"` se escribe «1.250,5» y se recibe «1250.5».
- `ColorField`: un color en un campo de formulario, con su muestra y su código. Entiende «FA0» y lo completa.
- `TextDiff`: qué ha cambiado en un texto o en un valor: lo que se quita, tachado, y lo que se añade, marcado.
- `HistoryList`: lo que ha ido pasando con algo, por días y con lo último arriba: qué, cuándo, quién o «automático» y, si lo hay, el motivo.
- `TableGroup`: un grupo de filas que se pliega dentro de una tabla, con su nombre a la vista aunque la tabla se desplace. Es el que ya usaban por dentro las tablas de precios.
- `VariableField`: un mensaje con datos que se rellenan solos («{{nombre}}»), y el menú para meterlos donde está el cursor.
- `EmailsField`: varios correos en un campo. Cada uno queda en su etiqueta al escribir una coma o un espacio, al pegarlos o con Intro, y se pueden ofrecer los del equipo. Uno mal escrito se queda para arreglarlo, con su error.
- `DataLink`: un dato que es un enlace, como un teléfono, un correo o la ficha de alguien.
- `parseNumber`: el número que alguien ha escrito («1.250,5» o «1250.5»), con cualquier idioma del navegador.

#### Opciones nuevas

- `useUnsavedChanges`: con un panel al lado de la página y algo escrito, pulsar otra fila, una pestaña o el menú ya no se lleva lo escrito: no actúa hasta que se contesta la pregunta. Lo mismo con un enlace del panel. Lo que se mira mientras se rellena, como una vista previa, lleva `data-preview` y se puede usar; con `{ holdPage: false }` la página no se para. `leave(then)` pregunta antes de otra cosa que se lleva lo escrito sin cerrar, como pasar al siguiente. «Seguir aquí» vuelve al campo en el que se escribía.
- `PropSelect`: `create` pide el nombre en el mismo menú, sin otra ventana encima, y empieza con lo que se buscaba. `closeLabel` ya no hace falta, y sin `nameLabel` la etiqueta del campo es `title`. Con `finalFocus` se dice adónde va el foco al cerrarse.
- `FileUpload`: `onRejectedChange` dice qué archivos rechazados siguen a la vista, también al quitar uno.
- `PeriodNav`: sin `onToday` ya se está en hoy, y su botón se apaga.
- `KanbanColumnTitle`: `color`, para las fases con su propio color, como en `PropSelect`.

#### Lo que cambia

- Al cerrar una ventana, una pregunta o un panel, el foco vuelve a donde estaba aunque se abriera desde el código: a la fila, al botón o al campo. Desde un menú, al botón del menú. Si ya se devolvía a mano con `onCloseAutoFocus`, sigue valiendo lo tuyo.
- `ResponsiveList`: al pulsar una fila con el ratón, el foco queda en ella, y con el teclado se sigue desde ahí.
- Lo mismo se llama igual en todas partes: «Eliminar».
- Una etiqueta gris se ve también en una fila elegida. En el móvil, la fila elegida de `ResponsiveList` se marca igual que en la tabla.
- Los importes llevan los puntos de los miles mientras se escriben, y se recolocan a cada cifra: en los campos de Finanzas, en los precios y en `EditableText`. Al quitar la última de «1.250» quedan 125, y no 1,25.
- En una gráfica de Finanzas, el nombre al final de una línea ya no tapa la última barra.
- `InvoiceTimeline` es ahora `HistoryList`, con lo último arriba. El nombre viejo sigue funcionando.
- `ServicePriceEditor` y las tablas de precios entienden la coma con el navegador en cualquier idioma. En inglés, «48,5» se leía 485.
- `BadgeWithDetail` no parte una fecha en dos líneas.
- `SafeMarkdown` pinta un `<br>` como un salto de línea, también en la celda de una tabla.
- En la leyenda de una gráfica, la única serie encendida dice que no se puede apagar.

## 12.1.1

### Patch Changes

- `AppShell` ya no deja en negro las esquinas de abajo de la página.
- `applyLocalFilters`, las condiciones de un filtro y el buscador de `Command` no distinguen las tildes: «malaga» encuentra «Málaga».
- `PropSelect` admite `id`, `aria-invalid` y `aria-describedby`, como los demás campos. Sin ninguna opción lo dice una sola vez.
- `StatCard` separa la minigráfica de la frase que lleva encima.
- Lo que se desplaza en la página, en un panel o en una ventana lleva `relative`, para que las casillas y los selectores de dentro no alarguen lo de detrás. En un panel montado a mano, ponlo también en su cuerpo.
- Se exporta el tipo `AppShellViewing`.

## 12.1.0

### Minor Changes

#### Componentes nuevos

- `FileUpload`: subir archivos, arrastrándolos o eligiéndolos. Una zona, una fila para un formulario (`size="sm"`) o encima de una página entera (`children`). Mira el tipo y lo que pesa, y enseña cómo va cada archivo.
- `DateRangePicker`: de qué día a qué día, con días futuros y atajos (hoy, mañana, resto de la semana, próxima semana, próximo mes). Para filtrar lo que ya ha pasado sigue `DateRangeFilter`.
- `Page`: el título, las acciones y los márgenes de una página, y una línea con las pestañas (`tabs`) y los filtros sueltos a su derecha (`filters`). Con `fill`, ocupa el alto de la ventana.
- `EmptyState`, `LoadError` y `ChartCard`: `Empty`, `Alert` y `Card` ya montados para cuando no hay nada, cuando algo no ha cargado y para una gráfica.
- `SearchField`: `Combobox` ya montado para un formulario.
- `EmailFrame`: un correo entero dentro de la app, sobre blanco también en oscuro. Lo que traiga no se ejecuta, sus enlaces se abren en otra pestaña y, si es más ancho que su sitio, se reduce hasta caber. Mide lo que mida el correo, o `height`.
- `ConditionGroups`: quién entra solo en una lista o en una campaña, con las condiciones de `FilterBar`: hay que cumplir cada bloque, y dentro de un bloque basta con una. `describeConditions` las escribe en una frase.
- `ListPagination`: el pie de una lista que llega por páginas («101–125 de 1.240»).
- `PeriodNav`: pasar de una semana o de un mes a otro, y volver a hoy.
- `TimeGridSkeleton`: `TimeGrid` mientras carga.
- `MonthGrid`: un mes entero, junto a la semana de `TimeGrid`, con lo que hay cada día. En un sitio estrecho, un punto en los días que tienen algo. Con el tabulador se entra una vez y dentro se va con las flechas.
- `ReplyComposer`: la caja para responder a un cliente o dejar una nota al equipo. La nota va en ámbar y dice que solo la ve el equipo. En una llamada, solo nota (`mode="note"` sin `onModeChange`); si ahora no se puede responder, enseña por qué (`blocked`).
- `StageTrack`: por qué etapa va un proceso, como una candidatura o un negocio: las hechas, la actual con su nombre y las que faltan, unidas por una línea y con el día en que se entró en cada una. Si se cierra antes de acabar, dice cómo y cuándo (`closed`).
- `SortableList` y `SortableRow`: una lista que se ordena arrastrando, la que `ColumnManager` ya usaba por dentro. Y `SortableGroups`, `SortableGroup`, `SortableItem` y `SortableHandle`, para llevar una tarjeta de una columna de `Kanban` a otra o una fila de un grupo a otro. Con el ratón se coge de cualquier parte; con el dedo, del asa o manteniendo pulsada la tarjeta; con el teclado, espacio la coge, las flechas la llevan y espacio la suelta. Al soltarla, `onMove` dice en qué grupo queda y delante de cuál.
- `RecordColumns`: las tres columnas de una ficha, con los márgenes de la página. Cada una se desplaza por su lado, su ancho se cambia arrastrando la línea que las separa y se recuerda con `storageKey`. Si no caben las tres, la tercera baja debajo de la primera; en el móvil van una debajo de otra (`centerFirst`, para que lo del centro vaya antes). Nada se vuelve a montar al cambiar de sitio.
- `DataList` y `DataRow`: los datos de algo, uno por línea, con su nombre en gris y el valor a la derecha. Un valor largo baja y se lee entero, y sin valor sale una raya. Para un panel, una ficha o una factura.
- `RowNav`: las flechas y «3 de 13», para pasar de una fila a la de al lado sin volver a la lista. También con las teclas J y K, menos mientras se escribe o si hay una ventana encima.
- `CopyButton`: copia un dato y dice «Copiado» en el mismo sitio, o que no se ha podido. Solo el icono con su globo, dentro de un campo (`size="icon-xs"`) o con el texto a la vista. Rambo ya copia con él.
- `AudioPlayer`: el audio de una llamada, con su onda. Retrocede 5 segundos, avanza 10, cambia de velocidad (empieza a 1,2x) y se descarga. Con `playFrom` se le lleva a un segundo y con `onTime` se sabe por dónde va, para que la transcripción lo siga. Donde no cabe en una línea, la onda va encima. Usa wavesurfer.js, que se baja con el primer audio.
- `MomentButton`: el botón que lleva a un momento de la llamada («0:41»), el que ya usaban `TranscriptEvidence` y los hallazgos por dentro.
- `ChartEmpty`: una gráfica sin datos, con el alto que tendría y, si hace falta, qué hacer para verla.
- `CommandDescription`: en el buscador, un texto en gris al lado de cada resultado, como de quién es.
- `CodeEditor`: escribir código dentro de un `CodeBlock`, con números de línea y los colores de su lenguaje (`cpp`, `java`, `javascript`, `php`, `python` y `typescript`). Se ve igual que `CodeBlockContent`, y sin `onChange` solo se lee. Usa CodeMirror, que se baja con el primer editor. Con `extensions`, la app le añade lo suyo, como escribir entre varios.
- `useUnsavedChanges`: al cerrar una ventana o un panel con algo escrito, pregunta «¿Salir sin guardar?».
- `AutonexLogo`: el logotipo entero, isotipo y nombre, junto a `AutonexIsotipo`. Toma el color del texto, y su dibujo llega hasta los bordes.
- `BadgeWithDetail`: una etiqueta con su motivo en gris, debajo o al lado. Ya la usaban los estados de Cobros y de las integraciones por dentro.
- `formatFileSize`: lo que ocupa un archivo («1,2 MB»).
- `formatTime`, `formatShortDate`, `formatDateTime`, `formatWeekdayDate`, `formatDayHeading`, `formatWeek`, `formatMonth`, `formatWeekday` y `weekdayNames`: la hora, el día, la semana y el mes en el idioma de `setLocale`.

#### Opciones nuevas

- `AppSidebar`: la segunda barra se fija y se suelta. Fijada, la página le hace sitio, como hasta ahora. Suelta, sale encima al pasar por una sección, con el ratón o con el teclado, y se va al salir. Cada sección trae sus páginas en `pages` y su nombre completo en `title`; `title` y `children` de la barra siguen valiendo para la abierta. Entre las dos barras hay una línea, y en escritorio ya no sale el botón junto a la miga.
- `AppSidebar`: con `loading`, siluetas en las dos barras hasta que se sabe qué secciones tiene quien entra.
- `AppShell`: con `path`, la dirección de la pantalla, una ficha o un editor sube sobre su página al entrar y se va al volver. Al cambiar de pantalla se vuelve arriba. `pageHref`, la dirección de la página del menú, se pasa siempre: con ella sabe qué pantallas están dentro.
- `AppShell`: `impersonating` admite de quién es el panel que se está viendo (`name`) y cómo salir (`onExit`), y lo dice en una barra arriba. Con `true` sigue haciéndole sitio y nada más.
- `FilterBar`: con `conditionFields` sale «Añadir filtro», para filtrar por cualquier dato con una condición («Ciudad: contiene Madrid»). Van en `conditions`, dejan su píldora con las demás y se cambian pulsándola. `applyLocalFilters` también las aplica: las fechas, por días, y los números, como números.
- `DateRangeFilter`: `align`, como en `FilterPopover`, para que se abra hacia dentro cuando está a la derecha. `ColumnManager` ya se abre así, y en el móvil ningún menú de un filtro se pega al borde de la ventana.
- `TranscriptEvidence`: con `duration`, la transcripción dice dónde empieza la llamada y dónde acaba, con su icono y lo que duró.
- `formatDayHeading`: con `inline`, el día va en mitad de una frase («hoy», «martes»).
- `Avatar` y `OrganizationAvatar`: tamaños `xl` (64 px) y `2xl` (96 px), con las iniciales a su escala.
- `Badge`: variante `critical`, el rojo lleno, por encima de `destructive`.
- `Bubble`: variante `note`, en ámbar, para una nota del equipo que el cliente no ve. `BubbleContent` lleva `active`, el borde de la que se está oyendo en el audio.
- `PropSelect`: `disabled` en cada opción. Se apaga y su motivo (`hint`) se lee entero. En el menú, un nombre largo se lee en dos líneas.
- `ServiceIcon`: el icono de Google (`google`), para entrar con su cuenta.
- `Item`: también se nota al pasar por encima cuando es un botón.
- `Progress`: `mark`, una raya donde se debería estar, como lo que tocaría llevar hoy.
- `KanbanCard`: con `onClick`, se llega a ella con el teclado y se abre con Intro o con espacio.
- `MeetingRecordingCard`: `size="sm"`, para la columna de una ficha, y `headingLevel`, el nivel de su título en la página.
- `TimeGrid`: `isCancelled` pone una clase en gris, con la hora tachada y sin poder arrastrarla. `renderItem` recibe la hora ya escrita (`time`), que se queda en la de empezar cuando no cabe entera. A un bloque también se llega con el teclado: se lee entero, y con Intro se abre.
- `TimeGrid`: `kind` en cada franja de `areasOf`. Con `available`, lo que se puede reservar queda en blanco y el resto en gris, como en cualquier calendario; con `blocked`, en gris.
- `DatePicker`: `disabled`, `aria-label`, `aria-invalid` y `aria-describedby`. Si hoy no se puede elegir, se abre por el primer día que sí.
- `RecurringCostDialog` y `MilestonesDialog` son ahora un panel, para ver la previsión mientras se rellenan. Preguntan antes de salir con algo escrito y, si no se puede guardar, siguen abiertos y lo dicen.
- `stickyRow` y `stickyCell`: la primera columna quieta en una tabla ancha, como ya hacían las de Finanzas.
- Los textos del RAP (`GateRow`, `RapVerdictBadge`, `SeverityBadge`, `FindingCard`, `DimensionBars`, `TranscriptEvidence` y `ToolCallTimeline`) y las frases de lo que hace el agente o Rambo salen en catalán y en inglés, según `setLocale`. Sus props siguen mandando. `toolStepText` da la frase de una herramienta («Ha consultado disponibilidad»), y `assistantStepText`, la de un paso de Rambo.
- `Alert`, `TabsList` y `SheetContent` escriben su variante o su tamaño en el HTML (`data-variant`, `data-size`).

#### Arreglos

- `Accordion`: el bloque que se abre ya no se queda en 16 px con el texto cortado. Era del original con la última versión de Radix.
- `Accordion`: con el teclado se ve en qué pregunta estás, con el anillo de un botón.
- Lo que se abre desde un botón (`Popover`, `Select`, `Combobox`, `PropSelect`, `DatePicker` y los filtros) se llama como ese botón para un lector de pantalla. Las opciones en tarjetas, como el texto de su tarjeta. También tienen nombre el buscador de `Command`, la flecha y las aspas de `Combobox`, y `ViewToggle`.
- `DatePicker` y `DateRangePicker`: un lector de pantalla lee qué fecha es y cuál lleva puesta, como en un `Select`. Quitar la fecha es un botón aparte, al que se llega con el tabulador. Su papel es ahora `combobox`: una prueba que lo busque como `button` tiene que cambiar.
- `PropSelect` y `DatePicker` sin caja: dentro de algo que se ajusta a su contenido, como `ItemActions`, el texto ya no pierde las últimas letras. Lo que no cabe acaba en puntos suspensivos.
- `Select`: un valor largo acaba en puntos suspensivos, en vez de cortarse a media palabra. `PropSelect` en un formulario abre una lista tan ancha como su campo.
- `Combobox` de varios valores: el texto de ejemplo va en el gris de los demás campos.
- `ServicePriceEditor` y `ServicePriceMatrix`: el nombre largo de una tarifa va en varias líneas, y la tabla no se ensancha por él.
- `ContactRecordSkeleton`: va en las columnas de `RecordColumns`, con sus márgenes y, con `storageKey`, con el ancho que se les haya dado. Quien le ponía los márgenes por fuera tiene que quitarlos. Sus medidas son las de una ficha cargada.
- `AudioPlayerSkeleton`: en un sitio estrecho, la onda va encima, como en `AudioPlayer`.
- `ProfileSkeleton`: donde hay una casilla, dibuja una casilla.
- `AppShell`: lo que una página pone por encima de lo suyo, como las casillas de una tabla o una columna fija, ya no tapa la segunda barra suelta.
- `SidebarNavItem`: con chincheta, el nombre tiene más sitio. «Base de conocimientos» se lee entero.
- Lo que se desplaza ya no se corta a secas: llega a una línea debajo del título de una `KanbanColumn` y del buscador de `AssistantChatsPanel`, y se desvanece también arriba en `AssistantSidePanel`, `TranscriptEvidence` y `QuotaCard`.
- `KanbanColumn`: con más tarjetas de las que caben, se desplazan en vez de aplastarse.
- `CushionEditor`: si no se puede guardar, sigue abierto con lo escrito y lo dice.
- `ReceivablesPanel`: si la tabla no cabe, se corta el nombre del cliente y no el último botón. `ScenarioCards` ya no parte «Caja mínima» en dos líneas.
- Gráficas con objetivo: su nombre ya no pisa lo que se lee al final de una línea, ni su raya cruza el texto.
- La serie apagada en la leyenda de una gráfica sale tachada, en vez de casi transparente: ahora se lee.
- `CashPeriodDetail`: su tabla ya no se desplaza 8 px hacia el lado. Al pasar por la cabecera de una columna, el fondo de su botón se ve entero, también en `FixedCosts`.
- El icono de los avisos de reservas, servicios y costes fijos va relleno, y los tres puntos de un archivo, en negrita, como en el resto.
- `WorkspaceSwitcher`: mientras carga, su silueta se ve sobre el gris de la barra.
- `FreshnessLine`: sin margen propio.
- Ordenar columnas o marcadores: Escape deja la fila donde estaba y ya no cierra la ventana, y una fila más alta que otra no se deforma al moverla.

#### Textos que ya se pueden cambiar

- `clearLabel` y `triggerLabel` en `ComboboxInput`, `removeLabel` en `ComboboxChip`, `label` en `Command` y en `ViewToggle`, `closeLabel` en `DialogContent` y `DialogFooter`, `label` en `SidebarTrigger` y `SidebarRail`, `mobileTitle` y `mobileDescription` en `Sidebar`, y `labels` en `ChannelBadge`.
- `sortLabels` en `ColumnManager` y `SidebarBookmarksItem`: lo que se oye al mover una fila con el teclado.
- La zona de `Toaster` se llama «Avisos» para quien no ve la pantalla. Se cambia con `containerAriaLabel`.
- `startLabel` y `endLabel` en `TranscriptEvidence`: «Inicio de la llamada» y «Fin de la llamada».
- Textos nuevos en `labels`: `conditions` en `FilterBar` (los mismos de `ConditionGroups`, de serie en `DEFAULT_CONDITION_LABELS`); `copyFailed` en Rambo; `cancelled` en `TimeGrid`; `viewing` y `exitViewing` en `AppShell`; `saveError` en `CushionEditor`; `saveError`, `unsaved` y los tres apartados (`what`, `howMuch` y `when`) en `RecurringCostDialog`; `unsaved` en `MilestonesDialog`; `pin` en `AppSidebar`, donde `collapse` es ahora «Dejar de fijar la lista»; `breadcrumb` en `AppShell`; `close` en `SidebarBookmarksItem`, `ImageViewerModal`, `ImageCropModal`, `EditableNameTable`, `RecurringCostDialog` y `MilestonesDialog`; `close`, `expand`, `collapse` y `resize` en `AssistantChatsPanel`; y `closeLabel` en el `create` de `PropSelect`.

## 12.0.1

### Patch Changes

- Va con `@autonexhub/tokens` 12.0.1, que suaviza la letra en Mac.
- En un texto con formato, el código y la cabecera de una tabla ya no salen en negrita.

## 12.0.0

### Major Changes

Los componentes base son los de [shadcn/ui](https://ui.shadcn.com) (estilo Luma) tal cual, con Tailwind 4 y React 19. [SHADCN.md](https://github.com/autonexhub/autonex-ui/blob/main/packages/react/SHADCN.md) dice cuáles son idénticos y qué cambia en los demás. Lo nuestro se ha rehecho con ellos, y donde dos piezas hacían lo mismo queda una. En Storybook, el menú va por uso y lo que se parece está en la misma página.

#### Para actualizar una aplicación

1. Subir a React 19 y Tailwind 4 y, si la aplicación los usa por su cuenta, a `sonner` 2 y `react-day-picker` 10. La librería ya no trae `recharts`.
2. Cambiar `tailwind.preset` por `@import "@autonexhub/tokens/theme.css"`.
3. Llamar a `setLocale("es-ES")` al arrancar. Las cifras, las fechas y los calendarios lo siguen: sobran los `locale` sueltos.
4. Cambiar lo que sale, con las tablas de abajo. Lo que falte lo dice TypeScript.
5. Repasar lo que cambia sin que TypeScript avise.

#### Sale

| Sale | En su lugar |
|------|-------------|
| `StatusDot` | `Badge` |
| `AutonexScore` | `ScoreBadge` con `scale={5}` |
| `EmptyState`, `ChartEmptyState`, `KanbanEmpty` | `Empty` |
| `SearchSelect`, y `Combobox` con `options` y `trigger` | `PropSelect` con `size="field"`. `Combobox` es ahora el original, por piezas |
| `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` | `Field` |
| `ColumnsButton`, `useColumnPrefs` | `ColumnManager` |
| `KpiTile`, `KpiStrip`, `FinanceStat`, `FinanceStatStrip`, `AgingFigures` | `StatCard` y `StatCardGrid` |
| `KpiStripSkeleton`, `FormSkeleton`, `CareersPositionsSkeleton` | `StatCardGridSkeleton`, `Skeleton`, `TableSkeleton` |
| `VoiceHourlyChart`, `ChannelStackedHourlyChart` | `HourlyChart` |
| `ChartFrame`, `LegendRow`, `TooltipBox`, `EndLabel`, `barShape`, `PanelChartTooltip`, `CHART_AXIS` y las demás `CHART_…` | `AreaChart`, `BarChart`, `DonutChart`, `HeatmapChart` o `EChart` |
| `chartColors`, `constructCategoryColors`, `getColorClassName`, `getYAxisDomain`, `sparklineSegments` | `CHART_COLORS`. Lo demás ya lo hace cada gráfica |
| `DocumentAttachmentCard` | `Attachment` |
| `WhatsAppIcon` | `WhatsappLogoIcon` de `@phosphor-icons/react` |
| `FileContextMenu` | Va dentro de `FileCard` |
| `ThemeToggle` | Va dentro de `UserMenu` |
| `ContextDropdown` | `DropdownMenu` |
| `RealmRail`, `RailEntry`, `SidebarShell` | `AppSidebar`: las secciones en `sections` y `footerSections`, y las páginas de la abierta como `children` |
| `SidebarSectionLabel` | `SidebarGroupLabel` |
| `SidebarBookmarksDialog` | Va dentro de `SidebarBookmarksItem` |
| `sidebarItemBase` y las demás clases sueltas, `RAIL_WIDTH`, `useSidebarArmed` | El `Sidebar` original |
| `SidebarLinkRenderer`, `FinanceRenderLink` | `RenderLink` |
| `setFinanceLocale`, `getFinanceLocale`, `DEFAULT_EXTRAS_LOCALE` | `setLocale`, `getLocale` |
| `formatCents`, `formatBp`, `formatMonthShort` y las demás de Finanzas | `formatMoney`, `formatMoneyCents`, `formatNumber`, `formatPercent`, `formatDate`, `formatDay` |
| `AssistantMessage`, `AssistantThread`, `AssistantThinking`, `AssistantVoiceBar`, `useWordReveal`, `useReducedMotion` | Van dentro de `AssistantChat` |
| `HoverCard` | `Popover`; para una aclaración corta, `Tooltip` |
| `Menubar`, `NavigationMenu` | `DropdownMenu` en un botón, y la navegación en `Sidebar` |
| `Drawer` | `Sheet` |
| `Carousel`, `AspectRatio`, `InputOTP` | Nada: no se usaban. Para la proporción, `aspect-video` o `aspect-square` |
| `ChartContainer`, `ChartTooltip`, `ChartLegend` y las demás de `chart` | `AreaChart`, `BarChart`, `DonutChart` o `EChart` |
| `ConversationOutcomeChart`, `DailyStatsChart` | `AreaChart` o `BarChart` con `series`, dentro de una `Card` |
| `EmailTimingChart` | `BarChart` |
| `LanguageDistributionChart` | `DonutChart` |
| `SectionHeader` | `CardHeader`, con `CardTitle`, `CardDescription` y `CardAction` |
| `LocationFilter`, `LocationFilterSection`, `DEFAULT_LOCATION_FILTER_LABELS` | `FilterPopover`. `parseLocationFilter` y las demás funciones siguen |
| `FamilySelect` | `PropSelect` con `size="field"` y `create` |
| `tabsListVariants` | Nada: `Tabs` tiene una sola forma |
| `MarginTable`, `MarginCharts` y las demás de márgenes, `VatAccountCard` | Nada: no se usaban |
| `visiblePeriods`, `cashBridge`, `nextMilestone`, `effectiveCompare` y otras cuentas de Finanzas | Nada: eran de dentro de las gráficas y tablas de antes |

#### Cambian de props

| Componente | Qué cambia |
|------------|------------|
| `Button` | Fuera `brand`, `success` y `chip` |
| `Badge` | Fuera `destructive-solid`, `success-solid` y `warning-solid` |
| `Alert` | Fuera `quiet-destructive`, `quiet-warning` y `quiet-success`: las normales ya son de color suave |
| `Bubble` | Fuera `brand` |
| `CommandDialog` | Ya no trae `Command`: va dentro, con su `shouldFilter` |
| `SheetContent` | `hideCloseButton` → `showCloseButton`. Fuera `variant`: queda `inline`, con dos anchos (`size`) |
| `Calendar` | Las props son las de `react-day-picker` 10: `initialFocus` → `autoFocus`, `fromMonth` → `startMonth`, `toMonth` → `endMonth` |
| `AreaChart`, `BarChart` | `series` (`key`, `label` y `color`) en lugar de `categories` y `colors`. `label` es obligatoria: la lee el lector de pantalla |
| `Sparkline` | `stroke` → `color`. Fuera `strokeWidth`, `min` y `max` |
| `StatCard` | `delta` es `{ text, good }`, y la unidad va en `value` |
| `AppShell` | `open` y `onOpenChange` en lugar de `isMobile`, `collapsed`, `railPinned` y `onToggleSidebar`. `rail` y `sidebar` son ahora `sidebar`, con `AppSidebar`. Los botones de la cabecera van en `actions`. `onFeedback` pasa a `UserMenu` |
| `SidebarNavItem`, `SidebarBookmarksItem`, `QuotaCard`, `WorkspaceSwitcher`, `UserMenu` | Fuera `collapsed` y lo que dependía de él: lo sabe la barra |
| `UserMenu`, `WorkspaceSwitcher` | `UserMenu` lleva `onFeedback`. `WorkspaceSwitcher` es el logo del cliente, va en `workspace` de `AppSidebar` y admite `actions` al pie de la lista |
| `ChannelBadge`, `ScoreBadge`, `GateBadge`, `PersonAvatar` | Fuera `size` |
| `BillingStatusBadge` | Seis estados. Fuera `variant`, y el motivo sale con `detail` |
| `MandateStatus` | `layout` → `detail` |
| `RapVerdictBadge` | Tres estados. `labels` es `{ states, details }` |
| `ServiceReviewBadges` | Un solo «Por revisar» con el motivo al lado. Fuera `max` |
| `PropSelect`, `PrioritySelect` | `trigger` es un elemento, por ejemplo un `Button`. Fuera `searchPlaceholder` en `PrioritySelect` |
| `Tabs` | `TabsList` ya no tiene `variant` |
| `FilterBar` | Fuera `columns`, `visibleColumns` y `labels.columns`: las columnas van con `ColumnManager` en `rightSlot`. En las fechas, fuera `this_week` y `last_week` |
| `DateRangeFilter` | `labels.presets` usa los periodos de `DATE_PRESETS`: `today`, `yesterday`, `last_7d`, `last_30d`, `this_month`, `last_month`, `last_12m` y `this_year` |
| `KanbanBoard` | Fuera `fadeEdges` y `fadeWidth` |
| `InvoiceBreakdown` | Fuera `compact` |
| `PairedBarsChart` | Fuera `barSize` y `band` |
| `TimeGrid` | `itemStyle` → `itemColor`: el color es una barra dentro del bloque, no su borde |
| `ToolCallTimeline` | `detailLabel`, `inputLabel` y `outputLabel` van en `labels` |

#### Cambia sin que TypeScript avise

- `Select`: las opciones van dentro de `SelectGroup`; sueltas, salen pegadas al borde de la lista. El campo mide lo que su texto (en un formulario, `className="w-full"`) y la lista se abre encima de él. Para abrirla debajo, `position="popper"`.
- `Card` deja 24 px arriba, abajo y entre sus hijos. Lo que iba suelto dentro va en `CardContent`; una tabla, en `TableCard`.
- `SheetContent` no trae relleno: lo llevan `SheetHeader` y `SheetFooter`, y el cuerpo lo pone con `px-6`.
- `SheetContent` con `inline` mide 440 px, o 560 con `size="lg"`, y en el móvil ocupa toda la pantalla. Se amplía hasta 960 px con un botón o arrastrando su borde, y recuerda el último ancho. Antes, el 58 % de la página. Quita los anchos puestos con `className`. Su cabecera y su pie llevan una línea, y los botones van a la derecha.
- `Dialog` mide 448 px, no tiene alto máximo ni se desplaza solo. Para uno largo, el ejemplo «Contenido largo» de Storybook.
- `PopoverContent` separa sus hijos 16 px.
- `DropdownMenuContent` mide lo que su botón, y 192 px como poco. Con textos largos, `className="w-56"`.
- `Tabs` sale con fondo gris, también en lo alto de una página.
- Botones y buscador miden 36 px, como los campos. Antes, 40.
- `AssistantSidePanel` ya no es una tarjeta: se apoya en el gris de la barra. Con él abierto, `AppShell` esconde el botón de Rambo.
- `AppShell` pone la única tarjeta blanca, la de la página. La segunda barra plegada se abre con el botón de la cabecera.
- `Avatar` mide 32 px. Antes, 40, que ahora es `size="lg"`.
- `Label` va en tinta y a 14 px. Antes, gris y a 12.
- `FilterBar` enseña un filtro y guarda el resto en «Más filtros» (`inlineLimit`). Orden y agrupar van en «Vista». Ya no trae margen debajo.
- `Toaster` pinta los avisos como `Alert`: enteros de color suave, sin borde y con sus esquinas.
- `Toaster` coge el tema de `next-themes`. Sin su `ThemeProvider` sigue al ordenador, no a la aplicación: pásale `theme`.
- En `DateRangeFilter` ningún periodo pasa de hoy: «Este año» llegaba a fin de año.
- `FilterPopover` con `showValue` nombra dos opciones y «y N más», sin el número. Antes, todas.
- `SeverityBadge` lleva el dibujo de `PriorityIcon`.
- En `TimeGrid` la letra es de 12 px y cada minuto mide 1,3 px (antes, 1,1): la rejilla es más alta. Los bloques van sin sombra.
- `TopicsBubbleChart` no escribe nombres por debajo de 12 px: los que no caben salen al acercar o al pasar por encima.
- Los colores de las gráficas son otros y van en otro orden.
- En `AssistantChat`, la pregunta nueva se coloca arriba en lugar de bajar siempre al final.

#### Textos de `labels`

| Componente | Fuera | Nuevos |
|------------|-------|--------|
| `AgendaExceptions` | | `kind`, `from`, `to` |
| `AlertsTable` | | `severityHint` |
| `AppShell` | `feedback` | |
| `ArrTrajectoryChart` | `milestones` | `chart`, `milestone` |
| `AssistantChat` | | `copy`, `copied`, `like`, `dislike`, `confirm`, `cancel`, `proposalStatus`, `sources`, `step`, `working`, `worked` |
| `AssistantChatsPanel` | | `retry`, `options`, `nameAria` |
| `AssistantSidePanel` | | `copy`, `copied`, `like`, `dislike`, `confirm`, `cancel`, `proposalStatus`, `sources`, `step`, `working`, `worked` |
| `BillingStatusBadge` | `statuses`, `clientStatuses`, `blocked` | `states`, `details`, `clientDetails` |
| `Booking…` | `detailsTitle` | `stepOf` |
| `CashFlowChart` | `lowAnnotation`, `breachWeek`, `breachMonth` | `chart`, `balanceForecast`, `low`, `breach` |
| `CashOverviewChart` | `cashScenarios` | `chart` |
| `CashPeriodDetail` | `estimatedShort` | `estimated` |
| `ConversionFunnelChart` | `title`, `dropoffReason`, `conversionRate`, `dropoffLabel` | `chart`, `count`, `share`, `dropoff`, `reasons`, `total` |
| `EditableNameTable` | | `editAria` |
| `FamilyServiceMatrix` | `expand`, `collapse` | |
| `FileCard` | `preview` | `actions` |
| `FilterBar` | `groupBy`, `none`, `from`, `to`, `pickDate` | `view`, `group`, `dateOperators` |
| `FixedCosts` | `byCategory`, `dayN` | `share`, `onDay`, `actionHeader` |
| `ForecastDrivers` | `overridden`, `editFixed` | `hint`, `edit` |
| `ForecastTable` | | `mrr`, `ebitda` |
| `IntegrationStatusBadge` | `unconfigured` | |
| `LocationMultiSelect` | | `name`, `noResults` |
| `MandateStatus` | `summary` | `revoked` |
| `MeetingRecordingCard` | | `done`, `pending` |
| `PairedBarsChart` | | `chart` |
| `RapVerdictBadge` | `indeterminate`, `pass`, `fail`, `no_basis` | `states`, `details` |
| `ReceivablesPanel` | `aging` | `noDueTotal` |
| `SafeMarkdown` | | `done`, `pending` |
| `ScenarioCards` | `scenario`, `select` | `perYearIn`, `inMonth` |
| `ServicePriceMatrix` | `expand`, `collapse` | |
| `SeverityBadge` | `clean` | |
| `SidebarNavItem` | | `toggle` |
| `StatementTable` | `deltaVs` | |
| `TimeSelect` | `search` | |
| `TopicsBubbleChart` | | `chart`, `count` |
| `TranscriptView` | | `list` |
| `UserMenu` | | `feedback`. `settings` dice «Mi cuenta» |
| `WorkspaceSwitcher` | `loading` | |

### Minor Changes

- Originales que faltaban: `Attachment`, `CodeBlock`, `Empty`, `Marker`, `Message`, `MessageScroller`, `Spinner` y `Trace`.
- `ServiceIcon`: el icono de un servicio externo, un cuadrado blanco con su logotipo. Conoce quince. `IntegrationCard`, `IntegrationDetailHeader`, `IntegrationPrompt` y `MeetingRecordingCard` lo llevan con `service`. `GoogleCalendarCard`, `BookingConfirmation` y `SyncButton`, sin tocar nada.
- `EChart` dibuja cualquier gráfica de ECharts con nuestro tema, en claro y en oscuro. Se descarga al pintar la primera.
- Rambo IA enseña los pasos que da, pide confirmación antes de cambiar algo y admite opciones y valoraciones: `steps`, `onProposal`, `onOption` y `onFeedback`.
- Los filtros se usan enteros con el teclado, también los que no llevan buscador: las flechas recorren la lista, e Intro o Espacio eligen.
- `LocationMultiSelect` admite `id`, para unirlo a su `FieldLabel`.
- `TableCard`, `TableRowHead`, `RowToggle`, `flushTable`, `useSort`, `sortRows` y `nextSort`, para que todas las tablas sean la misma.
- `setLocale`, `getLocale`, `formatNumber`, `formatPercent`, `formatDate`, `formatDateRange`, `formatDay`, `formatDuration` y `formatMoneyCents`.

## 11.10.0

### Minor Changes

- Meeting recordings (Marta › Talento › candidate): `MeetingRecordingCard` (+ `MeetingRecordingCardSkeleton`) with
  summary, action items and the transcript loaded on demand; `TranscriptView`, searchable without accents.
- `SafeMarkdown`: third-party markdown rendered as React elements (no HTML injection; only http(s)/mailto links).

### Patch Changes

- IntegrationPrompt: in a narrow column the button goes below the text instead of squeezing it.

## 11.9.0

### Minor Changes

- Integrations (Marta › Integraciones): `IntegrationCard` (+ `IntegrationCardSkeleton`), `IntegrationStatusBadge`
  (connected / disconnected / error / platform / unconfigured), `IntegrationDetailHeader` and `IntegrationPrompt`, the
  compact «Conecta X» call to action any screen shows when it needs a service.

### Patch Changes

- StatusDot: the neutral (`secondary`) dot was invisible — `bg-muted-foreground/60` is not generated for a `var()`
  colour. It is now `bg-muted-foreground` at 60 % opacity.

## 11.8.0

### Minor Changes

- BookingTimeStep: optional `durationMinutes`. With it each time reads «10:00–11:00» (and the guest's own range when
  their zone differs), two columns on mobile; without it, unchanged. For meetings longer than the 30-min start step.
- lib/booking-time: `endTime(date, time, minutes, tz, shownTz?)` — when a meeting ends, DST-safe.

## 11.7.0

### Minor Changes

- Booking pieces, moved from Marta (booking page /agendar and Agenda › Configuración), same look; text via `labels` (Spanish by default):
  - `BookingProgress`, `BookingHeader`, `BookingHostStep`, `BookingDateStep`, `BookingTimeStep` (shows the guest's own time when their zone differs), `BookingDetailsStep`, `BookingConfirmation` (+ «Añadir a Google Calendar»). Story 2-Molecules/Booking.
  - `GoogleCalendarCard`: connect / disconnect a person's Google Calendar, the calendar for new meetings and the ones that mark them busy. Story 2-Molecules/GoogleCalendarCard.
  - `AgendaExceptions`: special days (day off, or other hours for one date). Story 2-Molecules/AgendaExceptions.
  - Time helpers from `lib/booking-time`: `wallToInstant`, `guestTime`, `dateLong`, `tzCity`, `timeIn`, `toDateKey`, `fromDateKey`, `googleCalendarUrl`, `viewerTimeZone`, `tzOffsetMs`.
- `SearchSelect` (select with search for long lists; scrolls inside a Dialog) and `TimeSelect` (times typed the way people type them: «17», «1730», «9»), moved from Marta. `TimeSelect` is never narrower than 9rem, so «09:00» always fits. Story 2-Molecules/TimeSelect.

## 11.6.0

### Minor Changes

- `TimeGrid` (molecules): columns (days, spaces, people) × an hour axis. Blocks that overlap share lanes, expand on hover and can be dragged to another column/time (`onDropAt`, 5-min indicator); what a block shows comes from `renderItem`. Optional `areasOf` (background bands, e.g. available or blocked hours) and `onSelectRange` (drag on the empty grid, 15-min steps). Moved from Marta › Planificación, same look; also exports `layoutLanes`, `timeToMin`. Story 2-Molecules/TimeGrid.

## 11.5.0

### Minor Changes

- Dictation in the assistant box: `voice` (an `AssistantVoiceController`) on `AssistantComposer`, `AssistantChat` and `AssistantSidePanel` puts a mic inside the box, next to send. While speaking the box becomes `AssistantVoiceBar` (live waves from the mic level, timer, ✕ cancel, ✓ done); the transcribed text goes back into the box to review, never sent on its own. `AssistantComposerHandle.insertText()`. New labels: `dictate`, `stopDictation`, `cancelDictation`, `transcribing`.

## 11.4.0

### Minor Changes

- `AssistantSidePanel` and `AssistantChat` take `composerAddon`: a slot under the input box (at rest and with a thread) for the app's own controls, e.g. voice dictation.

## 11.3.0

### Minor Changes

- ResponsiveList: sortable columns. `ResponsiveListColumn.sortValue?: (item) => string | number | null | undefined` turns the header into a `SortableTableHead`; `ResponsiveList` gains `sort?: SortState | null` (controlled) and `onSortChange?(sort)`, with internal state when `sort` is omitted. Header cycle asc → desc → off; Spanish collation (accents and case ignored, natural numbers: F-2 before F-10), numbers as numbers, empty values (null/undefined/NaN) last in both directions, stable. Mobile cards follow the same order.
- Header sorting (internal state; off = API order; buttons outside a table header expose `aria-pressed` and an sr-only «(ascendente)/(descendente)») in `AlertsTable` (new header row Tipo / Descripción / Importe €, sorts before folding to 5; labels `typeHeader`, `descriptionHeader`, `actionHeader`), `CashPeriodDetail` (Concepto / Fecha / Importe for both columns; labels `conceptHeader`, `dateHeader`, `amountHeader`), `ReceivablesPanel` by-client table (every column; status by urgency) and `FixedCosts` (Coste / Día / Importe/mes inside each category; labels `costHeader`, `dayHeader`, `amountHeader`).
- ReceivablesPanel: invoices already in the bank (`cobrado_en_banco` flag, `AgingDocument.deposit`, `FinanceAging.deposited_cents`). New status `deposited` («en el banco», listed last and after overdue when sorting by status); the document shows «Cobrada · en el banco el {d}, falta conciliar en Holded» (`depositedFlag` label) and no days late, and does not count as overdue. New props `renderDocumentDetail?(doc)` (content under each expanded document, e.g. the deposit breakdown) and `note?` (above the figures, only when passed: no default note, so apps that already render their own see no change). Helper `depositedNoteText(aging, label?)` and label `ar.depositedNote` give «X € ya están en el banco y solo falta conciliarlos en Holded». Label groups are now merged per key, so 11.2 label objects stay valid. New types `AgingDeposit`, helper `isDeposited`.
- MrrBridgeChart / `bridgeSteps`: optional `paused` step (`MrrMovementMonth.paused_cents`, signed, label «En pausa», `pausedInfo` tooltip) before «Sin facturar / atrasadas», drawn only when non-zero and included in «MRR final». `labels.steps` is now partial.
- SortableTableHead: `aria-sort` on the active column and `type="button"`.
- Stories: ResponsiveList/Sortable, ResponsiveList/SortableControlled, 3-Organisms/FinanceSorting, FinanceV3/CobrosConFacturasEnElBanco, FinanceV3Kpis/PuenteConPausa. Vitest tests for all of it.

### Patch Changes

- @autonexhub/tokens@11.3.0

## 11.2.0

### Minor Changes

- Quality (RAP) components, `molecules/quality`: `GateBadge` (open / closed / not measured, `lowConfidence` marker, optional `label`), `GateRow` (gate with description and quoted evidence; "Ir al momento" shows m:ss or "turno N" and calls `onSeek(quote)`), `RapVerdictBadge` (`pass` Aprobada, `fail` No aprobada, `indeterminate` Indeterminada, `no_basis` Sin base), `SeverityBadge` (Crítica/Alta/Media/Baja/Limpia with a colour dot), `DimensionBars` + `RAP_DIMENSIONS` (VE Veracidad 32, PR Proceso 30, CO Conducción 22, TE Técnica 16; `null` = "Sin evaluar", tone below `threshold`), `FindingCard` (pattern, severity, dimension, confidence, penalty, quote and reason, "Ir al momento", Confirmado/Rechazado chip, `actions` slot, `active`), `TranscriptEvidence` (forwardRef `scrollToTurn`, highlighted turn scrolled into view, evidence markers, timestamps call `onSeek(seconds, turn)`), `ToolCallTimeline` (seek, duration, error, collapsible input/output JSON) and `Sparkline` (inline SVG, nulls break the line, optional fill). Helpers `formatOffset`, `momentLabel`, `sparklineSegments`. Spanish defaults, overridable by props.
- Stories under 2-Molecules/Quality and vitest tests.

### Patch Changes

- @autonexhub/tokens@11.2.0

## 11.1.0

### Minor Changes

- FilterBar (moved up from the Marta panel): search, per-field filters, date filter, Group by, Sort, Columns and "More filters". Applied filters show as pills below the bar (with ✕ and "Clear all"); clicking a pill reopens that filter for editing, also inside "More filters" (like Linear); buttons keep a reserved counter slot and a fixed order, so they don't shift when toggling; every menu is built from the system `Command` items, with search only above 7 options; the custom date range uses the system `DatePicker` (no native date inputs). Texts by `labels` (Spanish defaults, `defaultFilterBarLabels`), `extraChips` for app-specific filters, `disabled`, `inlineLimit`, `hideSearch`. Helpers `resolveDateRange` (local dates, Monday-first weeks), `applyLocalFilters`, `groupItems` and `FILTER_NULL`. Types `FilterBarState`, `FilterField`, `FilterBarOption`, `FilterValue`, `FilterDateRange`, `FilterDatePreset`, `SortOption`, `GroupByOption`, `FilterBarExtraChip`, `FilterBarLabels`.
- PropSelect + PropOption: clickable property chip that opens a system `Command` menu (groups, "None …", check, person avatar / colour dot / icon / hint per option, footer `actions`, search above 7 options); read-only without `onChange`.
- TagChip: clickable tag with a colour dot (empty, suffix, removable, disabled).
- PersonAvatar: `avatarUrl`/`avatar_url` photo or initials, unassigned placeholder, sizes `xs` (20px) and `sm` (24px).
- KanbanBoard: subtle 24px edge fade while scrolling horizontally (mask, only on the side with more content). On by default; `fadeEdges={false}` turns it off, `fadeWidth` changes it. New `KanbanBoardProps` type.
- ActiveFilters: optional `onSelect` / `isSelectable` / `editLabel` so a pill's text reopens its filter; the ✕ still removes it.
- InfoTip: dedicated story (2-Molecules/InfoTip).
- Also first published here: the ChannelBadge icon-only change listed under 11.0.0 (Phosphor icon in the channel colour, 16/18px) was committed after the 11.0.0 publish.
- Tests: vitest + happy-dom setup for the package (`pnpm test`).

### Patch Changes

- @autonexhub/tokens@11.1.0

## 11.0.0

### Minor Changes

- ChannelBadge: add the `facebook` channel (Messenger) — gray badge with a `bg-chart-4` dot and the "Facebook" label, same style as the other channels. `ChannelType` now includes `'facebook'`.
- ChannelBadge: icon-only (`showLabel={false}`) now shows the channel's Phosphor icon in the channel color (Phone, Globe, WhatsappLogo, InstagramLogo, FacebookLogo, PencilSimple) instead of the colored dot, with the label as tooltip and aria-label.

### Patch Changes

- @autonexhub/tokens@11.0.0

## 10.0.0

### Minor Changes

- Add Kanban (KanbanBoard, KanbanColumn, KanbanColumnTitle, KanbanEmpty, KanbanCard, KanbanCardSection) — the one board recipe used by Negocios, Tareas, Candidatos and Incidencias — and Plane-style priority (PriorityIcon, PrioritySelect, PRIORITY_ORDER, PRIORITY_META, priorityKey, priorityRank) for Marta's Incidencias.

### Patch Changes

- @autonexhub/tokens@10.0.0

## 9.0.0

### Minor Changes

- Remove the Linear-only pieces (the internal Linear task module was retired; tasks live in Plane):
  LinearFilterBar, MarkdownContent/MarkdownView, MicroConfetti/BigCelebration, LinearIssuesSkeleton, LinearKanbanSkeleton, BacklogPageSkeleton, their stories, and the canvas-confetti dependency. Docs/comments no longer mention the Linear context.
  Storybook deploy: ship an .htaccess so index.html, iframe.html and index.json are always revalidated (no stale "Couldn't find story" after a release).

### Patch Changes

- Updated dependencies
  - @autonexhub/tokens@9.0.0

## 8.0.0

### Minor Changes

- Move the remaining portable app UI into the package with stories, and give every component part a story:
  - ColumnsButton, WhatsAppIcon, MicroConfetti/BigCelebration, Drive (FileCard, FileContextMenu, GridView), LinearFilterBar, MarkdownContent/MarkdownView.
  - Services and pricing: FamilySelect, ServicePriceEditor, ServicePriceIssues, ServiceReviewBadges, ServicePriceMatrix, FamilyServiceMatrix (+ pricing helpers).
  - Billing: MoneyCell, BillingStatusBadge, MandateStatus, InvoiceBreakdown, InvoiceTimeline. Margins: MarginStatusBadge, MarginFilters, CostBreakdownPanel, MarginTable, MarginsSummaryCards, MarginCharts.
  - New stories for AutonexIsotipo, FinanceChartKit, FinanceStat, SidebarBookmarksDialog, LocationFilterSection and the small parts of Bubble, Alert, Item, Popover, Table, Sidebar, Dialog and Sheet.
    New dependency: canvas-confetti. All translatable components take `labels` props (Spanish defaults).

### Patch Changes

- Updated dependencies
  - @autonexhub/tokens@8.0.0

## 7.0.0

### Minor Changes

- Move the remaining app UI into the package, each with stories (single source of truth for the Storybook):
  - Finanzas: KpiTile/KpiStrip, FinanceStat, ForecastTable, ForecastDrivers, StatementTable, CashFlowTable, PlanVsActualTable, ReceivablesPanel, FixedCosts, AlertsTable, CashPeriodDetail, ScenarioCards, VatAccountCard, SyncButton, CushionEditor, Milestone/RecurringCost dialogs, and the cash/ARR/MRR/paired-bar charts + chart kit.
  - Charts: AreaChart, BarChart, TopicsBubbleChart, DailyStatsChart, VoiceHourly, LanguageDistribution, ConversionFunnel, EmailTiming, ChannelStackedHourly, ConversationOutcome.
  - ImageCropModal, AutonexScore, EditableNameTable, 17 page skeletons, PanelTooltipShell/PanelTooltipRow.
  - Stories for Atoms, Molecules and Organisms consolidated (Spanish text), plus page templates.
    All translatable components take `labels` props with Spanish defaults.

### Patch Changes

- Updated dependencies
  - @autonexhub/tokens@7.0.0

## 6.0.0

### Minor Changes

- 596ddf6: Add presentational navigation and assistant components, each with stories:
  AppShell, RealmRail, SidebarShell/SidebarNavItem/SidebarBookmarks (+ sidebar styles), UserMenu, WorkspaceSwitcher, ContextDropdown, AutonexIsotipo;
  AssistantSidePanel, AssistantChat, AssistantChatsPanel, AssistantComposer, AssistantMessage, AssistantThread, AssistantThinking (+ useReducedMotion, useWordReveal).
  Links go through a `renderLink` prop; text through `labels` props (Spanish defaults).

### Patch Changes

- Updated dependencies [596ddf6]
  - @autonexhub/tokens@6.0.0

## 5.0.0

### Minor Changes

- 0dd2e43: Move generic marta-backend components into the package, each with stories:
  SectionHeader, StatusDot, StatCard/StatCardGrid, OrganizationAvatar, DocumentAttachmentCard, PanelChartTooltip, LocationFilter, LocationMultiSelect, ResponsiveList, WhatsAppPreview, ErrorBoundary, ThemeToggle, ImageViewerModal.
  Alert: `quiet-*` variants. FilterPopover: searchable list (`searchThreshold`, `searchPlaceholder`, `noResultsLabel`). SheetContent: `closeLabel`. Bubble `tinted` variant and QuotaCard hover updated.
  Components that had translations take `labels` props (Spanish defaults).

### Patch Changes

- Updated dependencies [0dd2e43]
  - @autonexhub/tokens@5.0.0

## 4.0.0

### Minor Changes

- 7e2e8cf: Add molecules moved from marta-backend: EmptyState/ChartEmptyState, ChannelBadge, ScoreBadge, SortableTableHead, ViewToggle, FilterPopover, ActiveFilters, DateRangeFilter, QuotaCard, ColumnManager (+ useColumnManager/useColumnOrder), and generic skeletons (TableSkeleton, TableRowSkeleton, AudioPlayerSkeleton, CardGridSkeleton, FormSkeleton, ListSkeleton). Texts for i18n-bound components (ActiveFilters, DateRangeFilter, QuotaCard) are passed via props with Spanish defaults. Adds @dnd-kit dependencies.

### Patch Changes

- Updated dependencies [7e2e8cf]
  - @autonexhub/tokens@4.0.0

## 3.0.0

### Major Changes

- cb29af6: Resizable: migrate to react-resizable-panels v4 (`Group`/`Panel`/`Separator`). Props change: `orientation` replaces `direction`, sizes accept numbers or strings like "30%", `onLayoutChanged` replaces `onLayout`.

### Patch Changes

- Updated dependencies [cb29af6]
  - @autonexhub/tokens@3.0.0

## 2.0.1

### Patch Changes

- Add missing exports: ComboboxOption, ComboboxTrigger, KbdGroup
  - @autonexhub/tokens@2.0.1

## 2.0.0

### Minor Changes

- 2213dc7: Add new UI components: Bubble, ButtonGroup, Calendar, Carousel, Chart, Combobox, Command, DatePicker, Field, InputGroup, InputOTP, Item, Kbd, Pagination, Resizable, RichTextEditor, Sidebar

  - Migrated 18 new components from marta-backend
  - Added comprehensive exports for Field (FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldContent, FieldTitle)
  - Added comprehensive exports for InputGroup (InputGroupAddon, InputGroupInput, InputGroupTextarea)
  - Added Storybook stories for Calendar, Item, Combobox, DatePicker

### Patch Changes

- Updated dependencies [2213dc7]
  - @autonexhub/tokens@2.0.0

## 1.1.0

### Minor Changes

- feat(sheet): add inline variant for non-modal floating panel

  - Added `inline` prop to SheetContent for non-modal side panels
  - Added `container` prop for custom portal mounting
  - Added `inlineSheetVariants` for floating card styling (rounded-xl, shadow-lg)
  - Added shell panel host integration (`[data-shell-panel-host]`)
  - Inline variant floats with 8px margin inside the host container
  - Default width 58% of host (min 560px, max 1100px)

## 1.0.0

### Minor Changes

- Initial release of Autonex UI component library

  - 40+ React components built on Radix UI primitives
  - Core: Button, Card, Dialog, Input, Label
  - Form: Checkbox, Form, RadioGroup, Select, Slider, Switch, Textarea, Toggle, ToggleGroup
  - Overlay: Accordion, AlertDialog, Avatar, Collapsible, ContextMenu, DropdownMenu, HoverCard, Menubar, NavigationMenu, Popover, Progress, ScrollArea, Separator, Tabs, Tooltip
  - Additional: Alert, AspectRatio, Badge, Breadcrumb, Drawer, Sheet, Skeleton, Sonner (toasts), Table
  - Utilities: cn() class merging, useIsMobile hook

### Patch Changes

- Updated dependencies
  - @autonexhub/tokens@0.1.0
