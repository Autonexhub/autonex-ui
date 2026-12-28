import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from "react"
import { UploadSimpleIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react"
import { fileIcon } from "../../lib/file-icon"
import { formatFileSize, formatPercent } from "../../lib/format"
import { cn } from "../../lib/utils"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment"
import { Button } from "../ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"
import { Spinner } from "../ui/spinner"

/** Un archivo de la lista. Un `File` recién elegido ya vale tal cual. */
export interface UploadFile {
  /** Para distinguir dos que se llaman igual. */
  id?: string | number
  name: string
  /** En bytes. */
  size?: number
  /** «image/png»: elige el icono. */
  type?: string
  /** Por defecto, `done`. */
  state?: "uploading" | "processing" | "error" | "done"
  /** De 0 a 100, mientras sube. */
  progress?: number
  /** Qué ha fallado: «Se ha cortado la conexión». */
  error?: string
  /** Su miniatura, si es una imagen. */
  preview?: string
}

export interface FileUploadLabels {
  /** El título de la zona, si admite varios o solo uno. En el móvil no se arrastra: ahí sale `choose`. */
  drop: string
  dropOne: string
  choose: string
  chooseOne: string
  /** Con un archivo ya encima. */
  release: string
  change: string
  retry: string
  cancel: string
  remove: string
  uploading: string
  processing: string
  /** Si ha fallado y no se sabe por qué. */
  failed: string
  wrongType: string
  tooBig: (max: string) => string
}

export const DEFAULT_FILE_UPLOAD_LABELS: FileUploadLabels = {
  drop: "Arrastra aquí tus archivos",
  dropOne: "Arrastra aquí el archivo",
  choose: "Elegir archivos",
  chooseOne: "Elegir archivo",
  release: "Suelta aquí",
  change: "Cambiar",
  retry: "Reintentar",
  cancel: "Cancelar",
  remove: "Quitar",
  uploading: "Subiendo",
  processing: "Procesando",
  failed: "No se ha podido subir",
  wrongType: "Este tipo de archivo no vale",
  tooBig: (max) => `Pesa más de ${max}`,
}

export interface RejectedFile {
  file: File
  reason: string
}

export interface FileUploadProps<F extends UploadFile = UploadFile> {
  /** Los que valen, elegidos o soltados encima. Subirlos es cosa de la app. */
  onFiles: (files: File[]) => void
  /** Los que no, con su motivo. En la zona ya salen en rojo; con `children` hay que avisar. */
  onReject?: (rejected: RejectedFile[]) => void
  /** Los que no valen y siguen a la vista, también al quitar uno. Con alguno, no se guarda como si estuviera subido. */
  onRejectedChange?: (rejected: RejectedFile[]) => void
  /** Lo que ya hay: subiendo, subido o con su error. */
  files?: F[]
  onRemove?: (file: F) => void
  /** Saca «Reintentar» en los que han fallado. */
  onRetry?: (file: F) => void
  /** Los tipos que valen, como en un `<input>`: «.pdf,.docx», «image/*». */
  accept?: string
  /** Lo que puede pesar cada uno, en bytes. */
  maxSize?: number
  /** Varios a la vez. Sin esto, el archivo ocupa el sitio de la zona. */
  multiple?: boolean
  /** Qué se puede subir: «PDF o Word, hasta 10 MB». */
  hint?: ReactNode
  /** `sm`: una fila, para un campo de un formulario. */
  size?: "default" | "sm"
  /** En lugar de la zona: una página o una foto. Se suelta encima, y `choose` abre el selector desde cualquier botón. */
  children?: (choose: () => void) => ReactNode
  disabled?: boolean
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "aria-label"?: string
  labels?: Partial<FileUploadLabels>
  className?: string
}

/** Si un archivo es de los que pide `accept`. El navegador solo lo mira al elegir: al soltar pasa cualquiera. */
const accepts = (accept: string | undefined, file: File): boolean => {
  const rules = (accept ?? "").toLowerCase().split(",").map((rule) => rule.trim()).filter(Boolean)
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()]
  return rules.length === 0 || rules.some((r) => (r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r))
}

const carriesFiles = (e: { dataTransfer: DataTransfer | null }) => !!e.dataTransfer?.types.includes("Files")

/** El foco y el error, como en cualquier campo: los tiene el `<input>`, que no se ve. */
const fieldState =
  "group-has-[input:focus-visible]/file-upload:border-ring group-has-[input:focus-visible]/file-upload:ring-3 group-has-[input:focus-visible]/file-upload:ring-ring/30 group-has-[input[aria-invalid=true]]/file-upload:border-destructive group-has-[input[aria-invalid=true]]/file-upload:ring-3 group-has-[input[aria-invalid=true]]/file-upload:ring-destructive/20"

/**
 * Subir archivos, arrastrándolos o eligiéndolos: una zona (`Empty` con borde) o, en un formulario, una fila, y cada
 * archivo en su `Attachment`. No sube nada: avisa de los que valen y enseña cómo va cada uno.
 */
export function FileUpload<F extends UploadFile = UploadFile>({
  onFiles,
  onReject,
  onRejectedChange,
  files = [],
  onRemove,
  onRetry,
  accept,
  maxSize,
  multiple = false,
  hint,
  size = "default",
  children,
  disabled = false,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-label": label,
  labels,
  className,
}: FileUploadProps<F>) {
  const l = { ...DEFAULT_FILE_UPLOAD_LABELS, ...labels }
  const input = useRef<HTMLInputElement>(null)
  const ownId = useId()
  const hintId = useId()
  const [dragging, setDragging] = useState(false)
  const [rejected, setRejected] = useState<RejectedFile[]>([])
  const changeRejected = (next: RejectedFile[]) => {
    if (next.length === 0 && rejected.length === 0) return
    setRejected(next)
    onRejectedChange?.(next)
  }

  // Soltarlo fuera por error abriría el archivo en lugar de la página, y se perdería lo escrito.
  useEffect(() => {
    const stop = (e: globalThis.DragEvent) => {
      if (e.defaultPrevented || !carriesFiles(e)) return
      e.preventDefault()
      e.dataTransfer!.dropEffect = "none"
    }
    window.addEventListener("dragover", stop)
    window.addEventListener("drop", stop)
    return () => {
      window.removeEventListener("dragover", stop)
      window.removeEventListener("drop", stop)
    }
  }, [])

  const choose = () => input.current?.click()

  const take = (list: FileList | null) => {
    const chosen = [...(list ?? [])].slice(0, multiple ? undefined : 1)
    if (chosen.length === 0) return
    const reasonOf = (file: File) =>
      !accepts(accept, file) ? l.wrongType : maxSize !== undefined && file.size > maxSize ? l.tooBig(formatFileSize(maxSize)) : null
    const bad = chosen.flatMap((file) => {
      const reason = reasonOf(file)
      return reason ? [{ file, reason }] : []
    })
    changeRejected(bad)
    if (bad.length > 0) onReject?.(bad)
    const good = chosen.filter((file) => !reasonOf(file))
    if (good.length > 0) onFiles(good)
  }

  const drop = disabled
    ? {}
    : {
        onDragOver: (e: DragEvent) => {
          if (!carriesFiles(e)) return
          e.preventDefault()
          setDragging(true)
        },
        onDragLeave: (e: DragEvent) => {
          // Pasar por encima de lo que hay dentro no es salir.
          const box = e.currentTarget.getBoundingClientRect()
          if (e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom) return
          setDragging(false)
        },
        onDrop: (e: DragEvent) => {
          if (!carriesFiles(e)) return
          e.preventDefault()
          setDragging(false)
          take(e.dataTransfer.files)
        },
      }

  const all: { file: UploadFile; remove?: () => void; retry?: () => void }[] = children
    ? []
    : [
        ...files.map((file) => ({ file, remove: onRemove && (() => onRemove(file)), retry: onRetry && (() => onRetry(file)) })),
        ...rejected.map((one) => ({
          file: { name: one.file.name, state: "error" as const, error: one.reason },
          remove: () => changeRejected(rejected.filter((other) => other !== one)),
        })),
      ]
  const zone = !children && (multiple || all.length === 0)

  const title = dragging ? (
    l.release
  ) : (
    <>
      <span className="pointer-coarse:hidden">{multiple ? l.drop : l.dropOne}</span>
      <span className="hidden pointer-coarse:inline">{multiple ? l.choose : l.chooseOne}</span>
    </>
  )
  const zoneProps = {
    onClick: choose,
    className: cn("cursor-pointer transition-colors hover:bg-muted/50", dragging && "border-ring bg-muted hover:bg-muted", fieldState),
  }
  const button = (
    <Button asChild variant="outline" size="sm" className="pointer-coarse:hidden">
      <label htmlFor={id ?? ownId} onClick={(e) => e.stopPropagation()}>
        {multiple ? l.choose : l.chooseOne}
      </label>
    </Button>
  )

  return (
    <div
      data-slot="file-upload"
      data-size={size}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      className={cn("group/file-upload relative", !children && "flex w-full min-w-0 flex-col gap-2 data-disabled:pointer-events-none data-disabled:opacity-50", className)}
      {...drop}
    >
      <input
        ref={input}
        id={id ?? ownId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={label}
        aria-describedby={[zone && hint ? hintId : undefined, describedBy].filter(Boolean).join(" ") || undefined}
        aria-invalid={invalid || undefined}
        aria-hidden={!!children || undefined}
        tabIndex={zone ? undefined : -1}
        className="sr-only"
        onChange={(e) => {
          take(e.target.files)
          // Sin vaciarlo, volver a elegir el mismo archivo no avisaría.
          e.target.value = ""
        }}
      />

      {zone && size === "default" && (
        <Empty {...zoneProps} className={cn("flex-none border p-8", zoneProps.className)}>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UploadSimpleIcon />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            {hint && <EmptyDescription id={hintId}>{hint}</EmptyDescription>}
          </EmptyHeader>
          <EmptyContent className="pointer-coarse:hidden">{button}</EmptyContent>
        </Empty>
      )}
      {zone && size === "sm" && (
        <Attachment state="idle" {...zoneProps} className={cn("w-full", zoneProps.className)}>
          <AttachmentMedia>
            <UploadSimpleIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{title}</AttachmentTitle>
            {hint && (
              <AttachmentDescription id={hintId} className="whitespace-normal">
                {hint}
              </AttachmentDescription>
            )}
          </AttachmentContent>
          <AttachmentActions>{button}</AttachmentActions>
        </Attachment>
      )}

      {all.length > 0 && (
        <ul className="flex flex-col gap-2">
          {all.map(({ file, remove, retry }, i) => (
            <li key={file.id ?? `${file.name}-${i}`}>
              <FileRow
                file={file}
                labels={l}
                onChange={multiple ? undefined : choose}
                onRetry={retry}
                onRemove={
                  remove &&
                  (() => {
                    remove()
                    // El botón se va con el archivo: sin esto, el teclado volvería al principio de la página.
                    input.current?.focus({ preventScroll: true })
                  })
                }
              />
            </li>
          ))}
        </ul>
      )}

      {children?.(choose)}
      {children && dragging && (
        <div className="pointer-events-none absolute inset-0 z-40">
          {/* En una página larga, el aviso sigue a la vista. */}
          <div className="sticky top-0 h-full max-h-svh p-2">
            <Empty className="h-full border border-ring bg-background/90">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UploadSimpleIcon />
                </EmptyMedia>
                <EmptyTitle>{l.release}</EmptyTitle>
                {hint && <EmptyDescription>{hint}</EmptyDescription>}
              </EmptyHeader>
            </Empty>
          </div>
        </div>
      )}
    </div>
  )
}

function FileRow({
  file,
  labels: l,
  onChange,
  onRetry,
  onRemove,
}: {
  file: UploadFile
  labels: FileUploadLabels
  onChange?: () => void
  onRetry?: () => void
  onRemove?: () => void
}) {
  const { name, state = "done", progress, preview } = file
  const busy = state === "uploading" || state === "processing"
  const Icon = state === "error" ? WarningCircleIcon : fileIcon(file.type)
  const detail = {
    uploading: progress === undefined ? `${l.uploading}…` : `${l.uploading}, ${formatPercent(progress, 100)}`,
    processing: `${l.processing}…`,
    error: file.error ?? l.failed,
    done: file.size === undefined ? null : formatFileSize(file.size),
  }[state]
  const action = state === "error" && onRetry ? { text: l.retry, run: onRetry } : !busy && onChange ? { text: l.change, run: onChange } : null

  return (
    <Attachment state={state} className="w-full">
      <AttachmentMedia variant={preview && !busy ? "image" : "icon"}>
        {busy ? <Spinner aria-hidden /> : preview ? <img src={preview} alt="" /> : <Icon />}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle title={name}>{name}</AttachmentTitle>
        {detail && (
          <AttachmentDescription
            role={state === "error" ? "alert" : undefined}
            // El motivo se lee entero, y con el rojo entero: al 80 % no llega al contraste.
            className="group-data-[state=error]/attachment:whitespace-normal group-data-[state=error]/attachment:text-destructive"
          >
            {detail}
          </AttachmentDescription>
        )}
      </AttachmentContent>
      {(action || onRemove) && (
        <AttachmentActions className="gap-1">
          {action && (
            <Button type="button" variant="outline" size="sm" aria-label={`${action.text} ${name}`} onClick={action.run}>
              {action.text}
            </Button>
          )}
          {onRemove && (
            <AttachmentAction type="button" size="icon-sm" aria-label={`${busy ? l.cancel : l.remove} ${name}`} onClick={onRemove}>
              <XIcon />
            </AttachmentAction>
          )}
        </AttachmentActions>
      )}
    </Attachment>
  )
}
