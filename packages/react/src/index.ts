// Utilities
export { cn } from "./lib/utils"
export type { BadgeProps, ButtonProps, CalendarProps, TextareaProps } from "./lib/props"
export { getLocale, setLocale } from "./lib/locale"
export {
  formatDate, formatDateRange, formatDateTime, formatDay, formatDayHeading, formatDuration, formatFileSize, formatMoney, formatMoneyCents,
  formatMonth, formatNumber, formatPercent, formatShortDate, formatTime, formatWeek, formatWeekday, formatWeekdayDate, parseNumber, weekdayNames,
} from "./lib/format"
export { defaultRenderLink } from "./lib/render-link"
export type { RenderLink, RenderLinkProps } from "./lib/render-link"

// Hooks
export { useIsMobile } from "./hooks/use-mobile"
export { useWideEnough } from "./hooks/use-wide-enough"

// Core Components
export { Button, buttonVariants } from "./components/ui/button"

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "./components/ui/card"

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog"

export { Input } from "./components/ui/input"

export { Label } from "./components/ui/label"

// Form Components
export { Checkbox } from "./components/ui/checkbox"

export { RadioGroup, RadioGroupItem } from "./components/ui/radio-group"

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./components/ui/select"

export { Slider } from "./components/ui/slider"

export { Switch } from "./components/ui/switch"

export { Textarea } from "./components/ui/textarea"

export { Toggle, toggleVariants } from "./components/ui/toggle"

export { ToggleGroup, ToggleGroupItem } from "./components/ui/toggle-group"

// Piezas de shadcn/ui añadidas en la v12
export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from "./components/ui/empty"
export {
  Spinner,
} from "./components/ui/spinner"
export {
  MessageGroup,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "./components/ui/message"
export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "./components/ui/message-scroller"
export {
  Marker,
  MarkerIcon,
  MarkerContent,
  markerVariants,
} from "./components/ui/marker"
export {
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
} from "./components/ui/trace"
export {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
} from "./components/ui/attachment"
export {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
} from "./components/ui/code-block"
export { useHighlightedCode } from "./hooks/use-highlighted-code"

// Overlay Components
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/ui/accordion"

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogMedia,
} from "./components/ui/alert-dialog"

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
} from "./components/ui/avatar"

export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./components/ui/collapsible"

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "./components/ui/context-menu"

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./components/ui/dropdown-menu"

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
} from "./components/ui/popover"

export { Progress } from "./components/ui/progress"

export { ScrollArea, ScrollBar } from "./components/ui/scroll-area"

export { Separator } from "./components/ui/separator"

export { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs"

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./components/ui/tooltip"

// Additional Components
export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants } from "./components/ui/alert"

export { Badge, badgeVariants } from "./components/ui/badge"

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "./components/ui/breadcrumb"

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
} from "./components/ui/sheet"

export { Skeleton } from "./components/ui/skeleton"

export { Toaster, toast } from "./components/ui/sonner"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./components/ui/table"

// New Components
export { BubbleGroup, Bubble, BubbleContent, BubbleReactions, bubbleVariants } from "./components/ui/bubble"

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants } from "./components/ui/button-group"

export {
  Calendar,
  CalendarDayButton,
} from "./components/ui/calendar"

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "./components/ui/combobox"

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandDescription,
  CommandSeparator,
} from "./components/ui/command"

export {
  DatePicker,
  DateRangePicker,
  DEFAULT_DATE_RANGE_PICKER_LABELS,
  type DatePickerProps,
  type DateRangePickerLabels,
  type DateRangePickerProps,
  type DateRangeValue,
} from "./components/molecules/date-picker"
export { PickerTrigger, type PickerTriggerProps } from "./components/molecules/picker-trigger"
export { FileUpload, DEFAULT_FILE_UPLOAD_LABELS } from "./components/molecules/file-upload"
export type { FileUploadProps, FileUploadLabels, RejectedFile, UploadFile } from "./components/molecules/file-upload"

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
} from "./components/ui/field"

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
} from "./components/ui/input-group"

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
} from "./components/ui/item"

export { Kbd, KbdGroup } from "./components/ui/kbd"

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./components/ui/pagination"

export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "./components/ui/resizable"

export { RichTextEditor } from "./components/molecules/rich-text-editor"

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "./components/ui/sidebar"

// Molecules
export { Page, type PageProps } from "./components/molecules/page"
export { PublicPage, type PublicPageProps } from "./components/molecules/public-page"
export { LoadError, DEFAULT_LOAD_ERROR_LABELS, type LoadErrorLabels, type LoadErrorProps } from "./components/molecules/load-error"
export { EmptyState, type EmptyStateProps } from "./components/molecules/empty-state"
export { SearchField, type SearchFieldOption, type SearchFieldProps } from "./components/molecules/search-field"
export { ListPagination, DEFAULT_LIST_PAGINATION_LABELS, type ListPaginationLabels, type ListPaginationProps } from "./components/molecules/list-pagination"
export { PeriodNav, DEFAULT_PERIOD_NAV_LABELS, type PeriodNavLabels, type PeriodNavProps } from "./components/molecules/period-nav"
export { KanbanBoard, KanbanColumn, KanbanColumnTitle, KanbanCard, KanbanCardSection } from "./components/molecules/kanban"
export type { KanbanBoardProps } from "./components/molecules/kanban"
export {
  SortableGroup,
  SortableGroups,
  SortableHandle,
  SortableItem,
  SortableList,
  SortableRow,
  DEFAULT_SORTABLE_LABELS,
} from "./components/molecules/sortable"
export type { SortableGroupsProps, SortableLabels, SortableListProps } from "./components/molecules/sortable"
export { TimeGrid, DEFAULT_TIME_GRID_LABELS, layoutLanes, timeToMin } from "./components/molecules/time-grid"
export type { TimeGridLabels, TimeGridProps, TimeGridColumn, TimeGridSpan, TimeGridArea } from "./components/molecules/time-grid"
export { MonthGrid } from "./components/molecules/month-grid"
export type { MonthGridProps } from "./components/molecules/month-grid"
export { PriorityIcon, PrioritySelect, PRIORITY_ORDER, PRIORITY_META, priorityKey, priorityRank } from "./components/molecules/priority"
export type { Priority, PriorityKey, PriorityLabels } from "./components/molecules/priority"
export { ChannelBadge } from "./components/molecules/channel-badge"
export type { ChannelType } from "./components/molecules/channel-badge"
export { ScoreBadge } from "./components/molecules/score-badge"
export type { ScoreBadgeProps } from "./components/molecules/score-badge"
export { SortableTableHead } from "./components/molecules/sortable-table-head"
export { nextSort, sortRows, useSort } from "./components/molecules/sort-rows"
export type { SortGetters, SortValue } from "./components/molecules/sort-rows"
export type { SortState } from "./components/molecules/sortable-table-head"
export { ViewToggle } from "./components/molecules/view-toggle"
export { FilterPopover } from "./components/molecules/filter-popover"
export type { FilterOption, FilterPopoverProps } from "./components/molecules/filter-popover"
export { ActiveFilters } from "./components/molecules/active-filters"
export type { ActiveFilter, ActiveFiltersProps } from "./components/molecules/active-filters"
export { DateRangeFilter, defaultDateRangeFilterLabels } from "./components/molecules/date-range-filter"
export { DATE_PRESETS, defaultDatePresetLabels } from "./components/molecules/date-range-panel"
export type { DatePreset } from "./components/molecules/date-range-panel"
export type { DateRangeFilterLabels, DateRangePreset } from "./components/molecules/date-range-filter"
export { FilterBar, defaultFilterBarLabels, FILTER_NULL, resolveDateRange, applyLocalFilters, groupItems } from "./components/molecules/filter-bar"
export type { FilterBarProps, FilterBarState, FilterBarLabels, FilterBarOption, FilterBarExtraChip, FilterField, FilterValue, FilterDateRange, FilterDatePreset, SortOption, GroupByOption } from "./components/molecules/filter-bar"
export { ConditionGroups } from "./components/molecules/condition-filter"
export type { ConditionGroupsProps } from "./components/molecules/condition-filter"
export { DEFAULT_CONDITION_LABELS, describeConditions } from "./lib/conditions"
export type { Condition, ConditionField, ConditionGroup, ConditionKind, ConditionLabels, ConditionOperator } from "./lib/conditions"
export { PropSelect } from "./components/molecules/prop-select"
export type { PropSelectProps, PropOption, PropOptionId, PropSelectAction, PropSelectCreate } from "./components/molecules/prop-select"
export { BadgeWithDetail } from "./components/molecules/badge-with-detail"
export type { BadgeDetail, BadgeWithDetailProps } from "./components/molecules/badge-with-detail"
export { TagChip } from "./components/molecules/tag-chip"
export type { TagChipProps } from "./components/molecules/tag-chip"
export { PersonAvatar } from "./components/molecules/person-avatar"
export type { PersonAvatarProps, PersonAvatarPerson } from "./components/molecules/person-avatar"
export { QuotaCard, defaultQuotaLabels } from "./components/molecules/quota-card"
export type { QuotaView, QuotaLabels } from "./components/molecules/quota-card"
export { ColumnManager, mergeColumnOrder, useColumnOrder, useColumnManager } from "./components/molecules/column-manager"
export type { ColumnDefinition } from "./components/molecules/column-manager"
export { TableSkeleton, TableRowSkeleton, AudioPlayerSkeleton, CardGridSkeleton, ListSkeleton, TimeGridSkeleton } from "./components/molecules/skeletons"
export { StatCard, StatCardGrid, StatCardGridSkeleton, DEFAULT_STAT_CARD_LABELS } from "./components/molecules/stat-card"
export type { StatCardProps, StatCardLabels } from "./components/molecules/stat-card"
export { InfoTip } from "./components/molecules/info-tip"
export { RowToggle, TableCard, TableGroup, TableRowHead, flushTable, stickyCell, stickyRow } from "./components/molecules/table-card"
export type { TableGroupProps } from "./components/molecules/table-card"
export { OrganizationAvatar } from "./components/molecules/organization-avatar"
export type { OrganizationAvatarProps } from "./components/molecules/organization-avatar"
export { initialsFromName } from "./lib/initials"
export * from "./components/molecules/image-crop-modal"
export { ImageViewerModal } from "./components/molecules/image-viewer-modal"
export type { ImageViewerModalProps, ImageViewerModalLabels } from "./components/molecules/image-viewer-modal"
export { EmailFrame } from "./components/molecules/email-frame"
export type { EmailFrameProps } from "./components/molecules/email-frame"
export { WhatsAppToken, WhatsAppPreview } from "./components/molecules/whats-app-preview"
export type { WhatsAppPreviewProps, WhatsAppPreviewButton } from "./components/molecules/whats-app-preview"
export { ErrorBoundary } from "./components/molecules/error-boundary"
export type { ErrorBoundaryProps, ErrorBoundaryLabels } from "./components/molecules/error-boundary"
export { LOCATION_FILTER_ALL, LOCATION_FILTER_NONE, countLocationFilter, parseLocationFilter, sanitizeLocationFilter } from "./lib/location-filter"
export type { LocationFilterOption, LocationFilterValue } from "./lib/location-filter"
export { LocationMultiSelect } from "./components/molecules/location-multi-select"
export type { LocationMultiSelectProps, LocationMultiSelectLabels } from "./components/molecules/location-multi-select"
export { NumberInput } from "./components/molecules/number-input"
export type { NumberInputProps } from "./components/molecules/number-input"
export { EmailsField, DEFAULT_EMAILS_FIELD_LABELS } from "./components/molecules/emails-field"
export type { EmailsFieldProps, EmailsFieldLabels, EmailsFieldOption } from "./components/molecules/emails-field"
export { ColorField, DEFAULT_COLOR_FIELD_LABELS } from "./components/molecules/color-field"
export type { ColorFieldLabels, ColorFieldProps } from "./components/molecules/color-field"
export { VariableField, DEFAULT_VARIABLE_FIELD_LABELS } from "./components/molecules/variable-field"
export type { VariableFieldProps, VariableFieldLabels, VariableOption } from "./components/molecules/variable-field"
export { ResponsiveList, DEFAULT_RESPONSIVE_LIST_LABELS } from "./components/molecules/responsive-list"
export type { ResponsiveListProps, ResponsiveListColumn, ResponsiveListSelection, ResponsiveListLabels } from "./components/molecules/responsive-list"

export * from "./components/navigation"
export * from "./components/assistant"
export * from "./components/charts"
export * from "./components/skeletons"
export * from "./components/lists"
export * from "./components/finance"

export * from "./components/extras"
// Calidad (RAP): puertas, veredicto, gravedad, dimensiones, hallazgos, transcripción con evidencia, herramientas, sparkline
export * from "./components/molecules/quality"
export { TimeSelect, timeMatch, defaultTimeSelectLabels } from "./components/molecules/time-select"
export type { TimeSelectProps, TimeSelectLabels } from "./components/molecules/time-select"
export {
  BookingProgress, BookingHeader, BookingHostStep, BookingDateStep, BookingTimeStep, BookingDetailsStep, BookingConfirmation, defaultBookingLabels,
} from "./components/molecules/booking"
export type { BookingStepKey, BookingHost, BookingDay, BookingDetails, BookingResult, BookingLabels } from "./components/molecules/booking"
export { GoogleCalendarCard, defaultGoogleCalendarCardLabels } from "./components/molecules/google-calendar-card"
export type { GoogleCalendarStatus, GoogleCalendarEntry, GoogleCalendarCardLabels } from "./components/molecules/google-calendar-card"
export { AgendaExceptions, defaultAgendaExceptionsLabels } from "./components/molecules/agenda-exceptions"
export type { AgendaException, AgendaExceptionsLabels } from "./components/molecules/agenda-exceptions"
export {
  tzOffsetMs, wallToInstant, viewerTimeZone, tzCity, timeIn, endTime, guestTime, dateLong, toDateKey, fromDateKey, googleCalendarUrl,
} from "./lib/booking-time"
export {
  IntegrationCard, IntegrationCardSkeleton, IntegrationStatusBadge, IntegrationDetailHeader, IntegrationPrompt,
  defaultIntegrationStatusLabels,
} from "./components/molecules/integrations"
export type { IntegrationState, IntegrationStatusLabels, IntegrationCardProps } from "./components/molecules/integrations"
export { ServiceIcon } from "./components/molecules/service-icon"
export type { ServiceIconProps, ServiceName } from "./components/molecules/service-icon"
export {
  PanelBlock,
  PanelBlocks,
  PanelRow,
  PanelRows,
  DEFAULT_PANEL_BLOCK_LABELS,
  DEFAULT_PANEL_ROW_LABELS,
} from "./components/molecules/panel-blocks"
export type { PanelBlockLabels, PanelBlockProps, PanelBlocksProps, PanelRowLabels, PanelRowProps } from "./components/molecules/panel-blocks"
export { ReplyComposer, DEFAULT_REPLY_COMPOSER_LABELS } from "./components/molecules/reply-composer"
export type { ReplyComposerProps, ReplyComposerLabels, ReplyMode } from "./components/molecules/reply-composer"
export { DataList, DataRow } from "./components/molecules/data-list"
export type { DataListProps, DataRowProps } from "./components/molecules/data-list"
export { DataLink, type DataLinkProps } from "./components/molecules/data-link"
export { EditableText, DEFAULT_EDITABLE_TEXT_LABELS } from "./components/molecules/editable-text"
export type { EditableTextLabels, EditableTextProps } from "./components/molecules/editable-text"
export { HistoryList, DEFAULT_HISTORY_LIST_LABELS } from "./components/molecules/history-list"
export type { HistoryEvent, HistoryListLabels, HistoryListProps } from "./components/molecules/history-list"
export { TextDiff, DEFAULT_TEXT_DIFF_LABELS } from "./components/molecules/text-diff"
export type { TextDiffLabels, TextDiffProps } from "./components/molecules/text-diff"
export { RecordColumns, DEFAULT_RECORD_COLUMNS_LABELS } from "./components/molecules/record-columns"
export type { RecordColumnsProps, RecordColumnsLabels } from "./components/molecules/record-columns"
export { RowNav, DEFAULT_ROW_NAV_LABELS } from "./components/molecules/row-nav"
export type { RowNavProps, RowNavLabels } from "./components/molecules/row-nav"
export { AudioPlayer, DEFAULT_AUDIO_PLAYER_LABELS } from "./components/molecules/audio-player"
export type { AudioPlayerHandle, AudioPlayerLabels, AudioPlayerProps } from "./components/molecules/audio-player"
export { CodeEditor } from "./components/molecules/code-editor"
export type { CodeEditorProps, CodeEditorLanguage } from "./components/molecules/code-editor"
export { CopyButton, DEFAULT_COPY_BUTTON_LABELS } from "./components/molecules/copy-button"
export type { CopyButtonProps, CopyButtonLabels } from "./components/molecules/copy-button"
export { useUnsavedChanges, DEFAULT_UNSAVED_CHANGES_LABELS } from "./components/molecules/unsaved-changes"
export type { UnsavedChangesLabels } from "./components/molecules/unsaved-changes"
export { StageTrack, DEFAULT_STAGE_TRACK_LABELS } from "./components/molecules/stage-track"
export type { ProcessStage, StageTrackProps, StageTrackLabels } from "./components/molecules/stage-track"
export { SafeMarkdown } from "./components/molecules/safe-markdown"
export {
  MeetingRecordingCard, MeetingRecordingCardSkeleton, TranscriptView, groupTranscript,
  defaultMeetingRecordingLabels, defaultTranscriptLabels,
} from "./components/molecules/meeting-recording"
export type {
  MeetingRecordingCardProps, MeetingRecordingLabels, RecordingAction, TranscriptLine, TranscriptLabels,
} from "./components/molecules/meeting-recording"
