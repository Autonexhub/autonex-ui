# @autonexhub/react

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
