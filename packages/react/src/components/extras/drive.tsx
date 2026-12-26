import { Fragment, type ComponentType, type ReactNode } from "react"
import {
  ArchiveIcon,
  DotsThreeVerticalIcon,
  DownloadSimpleIcon,
  FileCodeIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  LinkSimpleIcon,
  MusicNoteIcon,
  PencilSimpleIcon,
  TrashIcon,
  VideoCameraIcon,
  type Icon,
} from "@phosphor-icons/react"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "../ui/attachment"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "../ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"
import { getLocale } from "../../lib/locale"
import { formatNumber } from "../../lib/format"

/** Archivo del Drive. */
export interface DriveFile {
  id: number
  original_name: string
  storage_key: string
  mime_type: string
  file_size: number
  updated_at: string
}

/** Carpeta del Drive. */
export interface DriveFolder {
  id: number
  name: string
  path: string
  updated_at: string
  file_count?: number
}

export interface FileCardLabels {
  open: string
  rename: string
  download: string
  share: string
  delete: string
  /** Nombre del botón de los tres puntos: «Acciones de Logo.png». */
  actions: (name: string) => string
  today: string
  yesterday: string
  /** "Hace 3 días" */
  daysAgo: (days: number) => string
  /** "12 archivos" */
  filesCount: (count: number) => string
}

export const DEFAULT_FILE_CARD_LABELS: FileCardLabels = {
  open: "Abrir",
  rename: "Renombrar",
  download: "Descargar",
  share: "Compartir",
  delete: "Eliminar",
  actions: (name) => `Acciones de ${name}`,
  today: "Hoy",
  yesterday: "Ayer",
  daysAgo: (days) => `Hace ${days} días`,
  filesCount: (count) => (count === 1 ? "1 archivo" : `${count} archivos`),
}

export interface FileCardProps {
  item: DriveFile | DriveFolder
  type: "file" | "folder"
  onOpen: (item: DriveFile | DriveFolder) => void
  onDownload?: (item: DriveFile) => void
  onShare?: (item: DriveFile) => void
  onDelete?: (item: DriveFile | DriveFolder) => void
  onRename?: (item: DriveFile | DriveFolder) => void
  labels?: Partial<FileCardLabels>
}

const MIME_ICONS: [RegExp, Icon][] = [
  [/^image\//, ImageIcon],
  [/^audio\//, MusicNoteIcon],
  [/^video\//, VideoCameraIcon],
  [/zip|rar|tar/, ArchiveIcon],
  [/javascript|json|xml/, FileCodeIcon],
]

const formatFileSize = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB"]
  const i = bytes > 0 ? Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1) : 0
  return `${formatNumber(bytes / 1024 ** i)} ${units[i]}`
}

const formatUpdated = (iso: string, l: FileCardLabels): string => {
  const date = new Date(iso)
  const now = new Date()
  const days = Math.floor((now.getTime() - date.getTime()) / 86_400_000)
  if (days === 0) return l.today
  if (days === 1) return l.yesterday
  if (days < 7) return l.daysAgo(days)
  return new Intl.DateTimeFormat(getLocale(), {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  }).format(date)
}

interface FileAction {
  label: string
  icon: ReactNode
  run: () => void
  destructive?: boolean
}

/** El mismo menú con las piezas del desplegable y con las del clic derecho. */
function FileActions({
  groups,
  parts: { Group, Item, Separator },
}: {
  groups: FileAction[][]
  parts: {
    Group: ComponentType<{ children: ReactNode }>
    Item: ComponentType<{ children: ReactNode; variant?: "default" | "destructive"; onSelect?: () => void }>
    Separator: ComponentType
  }
}) {
  return groups.map((actions, i) => (
    <Fragment key={actions[0].label}>
      {i > 0 && <Separator />}
      <Group>
        {actions.map((a) => (
          <Item key={a.label} variant={a.destructive ? "destructive" : "default"} onSelect={a.run}>
            {a.icon}
            {a.label}
          </Item>
        ))}
      </Group>
    </Fragment>
  ))
}

/** Un archivo o una carpeta del Drive. Se abre al pulsarla; lo demás está en los tres puntos y en el clic derecho. */
export function FileCard({ item, type, onOpen, onDownload, onShare, onDelete, onRename, labels }: FileCardProps) {
  const l = { ...DEFAULT_FILE_CARD_LABELS, ...labels }
  const file = type === "file" ? (item as DriveFile) : null
  const count = file ? undefined : (item as DriveFolder).file_count
  const name = file ? file.original_name : (item as DriveFolder).name
  const MediaIcon = file ? (MIME_ICONS.find(([mime]) => mime.test(file.mime_type ?? ""))?.[1] ?? FileTextIcon) : FolderIcon
  const detail = file ? formatFileSize(file.file_size) : count === undefined ? null : l.filesCount(count)

  const open: FileAction[] = [{ label: l.open, icon: <FolderOpenIcon />, run: () => onOpen(item) }]
  if (onRename) open.push({ label: l.rename, icon: <PencilSimpleIcon />, run: () => onRename(item) })
  const send: FileAction[] = []
  if (file && onDownload) send.push({ label: l.download, icon: <DownloadSimpleIcon />, run: () => onDownload(file) })
  if (file && onShare) send.push({ label: l.share, icon: <LinkSimpleIcon />, run: () => onShare(file) })
  const remove: FileAction[] = onDelete ? [{ label: l.delete, icon: <TrashIcon />, run: () => onDelete(item), destructive: true }] : []
  const groups = [open, send, remove].filter((g) => g.length > 0)

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <Attachment orientation="vertical" className="has-data-[slot=attachment-content]:w-full">
          <AttachmentMedia>
            <MediaIcon />
          </AttachmentMedia>
          <AttachmentContent className="w-full">
            <AttachmentTitle title={name}>{name}</AttachmentTitle>
            <AttachmentDescription className="flex flex-wrap justify-between gap-x-2">
              <span>{formatUpdated(item.updated_at, l)}</span>
              {detail && <span>{detail}</span>}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger aria-label={`${l.open} ${name}`} onClick={() => onOpen(item)} />
          <AttachmentActions>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <AttachmentAction variant="secondary" aria-label={l.actions(name)}>
                  <DotsThreeVerticalIcon />
                </AttachmentAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <FileActions groups={groups} parts={{ Group: DropdownMenuGroup, Item: DropdownMenuItem, Separator: DropdownMenuSeparator }} />
              </DropdownMenuContent>
            </DropdownMenu>
          </AttachmentActions>
        </Attachment>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <FileActions groups={groups} parts={{ Group: ContextMenuGroup, Item: ContextMenuItem, Separator: ContextMenuSeparator }} />
      </ContextMenuContent>
    </ContextMenu>
  )
}

export interface GridViewLabels {
  emptyTitle: string
}

export const DEFAULT_GRID_VIEW_LABELS: GridViewLabels = {
  emptyTitle: "No hay archivos en esta carpeta",
}

export interface GridViewProps {
  folders: DriveFolder[]
  files: DriveFile[]
  onOpenFolder: (folderId: number) => void
  onOpenFile: (file: DriveFile) => void
  onDownload?: (file: DriveFile) => void
  onShare?: (file: DriveFile) => void
  onDeleteFile?: (file: DriveFile) => void
  onDeleteFolder?: (folder: DriveFolder) => void
  onRenameFile?: (file: DriveFile) => void
  onRenameFolder?: (folder: DriveFolder) => void
  /** Textos de la rejilla y de las tarjetas. */
  labels?: Partial<GridViewLabels & FileCardLabels>
}

/** El Drive en cuadrícula: primero las carpetas y luego los archivos. */
export function GridView({
  folders,
  files,
  onOpenFolder,
  onOpenFile,
  onDownload,
  onShare,
  onDeleteFile,
  onDeleteFolder,
  onRenameFile,
  onRenameFolder,
  labels,
}: GridViewProps) {
  if (folders.length === 0 && files.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpenIcon />
          </EmptyMedia>
          <EmptyTitle>{labels?.emptyTitle ?? DEFAULT_GRID_VIEW_LABELS.emptyTitle}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {folders.map((folder) => (
        <FileCard
          key={`folder-${folder.id}`}
          item={folder}
          type="folder"
          labels={labels}
          onOpen={() => onOpenFolder(folder.id)}
          onDelete={onDeleteFolder ? () => onDeleteFolder(folder) : undefined}
          onRename={onRenameFolder ? () => onRenameFolder(folder) : undefined}
        />
      ))}
      {files.map((file) => (
        <FileCard
          key={`file-${file.id}`}
          item={file}
          type="file"
          labels={labels}
          onOpen={() => onOpenFile(file)}
          onDownload={onDownload}
          onShare={onShare}
          onDelete={onDeleteFile ? () => onDeleteFile(file) : undefined}
          onRename={onRenameFile ? () => onRenameFile(file) : undefined}
        />
      ))}
    </div>
  )
}
