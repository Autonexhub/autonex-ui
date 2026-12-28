import { useEffect, useId, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "../ui/input-group"
import { Label } from "../ui/label"
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group"
import { useAutoHeight } from "../../lib/use-auto-height"
import { cn } from "../../lib/utils"

/** Lo que se escribe: una respuesta, que le llega al cliente, o una nota, que solo ve el equipo. */
export type ReplyMode = "reply" | "note"

export interface ReplyComposerLabels {
  /** De los dos modos juntos, para quien no ve la pantalla. */
  mode: string
  reply: string
  note: string
  /** El campo, cuando se responde. En una nota es `note`. */
  replyField: string
  replyPlaceholder: string
  notePlaceholder: string
  noteHint: string
  send: string
  sending: string
  addNote: string
  addingNote: string
}

export const DEFAULT_REPLY_COMPOSER_LABELS: ReplyComposerLabels = {
  mode: "Qué escribes",
  reply: "Responder",
  note: "Nota",
  replyField: "Respuesta",
  replyPlaceholder: "Escribe al cliente",
  notePlaceholder: "Escribe una nota",
  noteHint: "Solo la ve el equipo",
  send: "Enviar",
  sending: "Enviando…",
  addNote: "Añadir nota",
  addingNote: "Guardando…",
}

export interface ReplyComposerProps {
  value: string
  onValueChange: (value: string) => void
  mode: ReplyMode
  /** Sin esto solo hay un modo: en una llamada, `mode="note"`. */
  onModeChange?: (mode: ReplyMode) => void
  /** Lo escrito, sin espacios de más. La app lo manda y vacía la caja. */
  onSend: (text: string, mode: ReplyMode) => void
  sending?: boolean
  /** A quién le llega la respuesta: «Le llega a Anna por WhatsApp». */
  hint?: ReactNode
  /** Ayudas para responder: respuestas guardadas, sugerir con IA. */
  tools?: ReactNode
  /** Por qué ahora no se le puede responder, en un `Alert`. Sale en lugar de la caja, y la nota sigue a mano. */
  blocked?: ReactNode
  labels?: Partial<ReplyComposerLabels>
  className?: string
}

/**
 * Responder a un cliente o dejar una nota para el equipo, en la misma caja. La nota va en ámbar, como luego en el hilo, y
 * siempre dice quién lo va a leer. Enter manda y Mayúsculas+Enter salta de línea.
 */
export function ReplyComposer({
  value, onValueChange, mode, onModeChange, onSend, sending = false, hint, tools, blocked, labels, className,
}: ReplyComposerProps) {
  const l = { ...DEFAULT_REPLY_COMPOSER_LABELS, ...labels }
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const note = mode === "note"
  const stopped = !note && Boolean(blocked)
  const reader = note ? l.noteHint : stopped ? null : hint
  const text = value.trim()

  useAutoHeight(field, value)

  // Al elegir el modo se pasa a escribir. La caja puede no estar hasta que cambia: espera a ese cambio.
  const chosen = useRef(false)
  useEffect(() => {
    if (chosen.current) field.current?.focus({ preventScroll: true })
    chosen.current = false
  }, [mode])

  const send = () => {
    if (!text || sending) return
    onSend(text, mode)
    field.current?.focus({ preventScroll: true })
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    send()
  }

  return (
    <form data-mode={mode} onSubmit={onSubmit} className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {onModeChange ? (
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label={l.mode}
            value={mode}
            onValueChange={(next) => {
              if (!next) return
              chosen.current = true
              onModeChange(next as ReplyMode)
            }}
          >
            <ToggleGroupItem value="reply">{l.reply}</ToggleGroupItem>
            <ToggleGroupItem value="note">{l.note}</ToggleGroupItem>
          </ToggleGroup>
        ) : (
          <Label htmlFor={id}>{note ? l.note : l.replyField}</Label>
        )}
        {reader && <p id={`${id}-reader`} className="text-sm text-muted-foreground">{reader}</p>}
      </div>
      {stopped ? (
        blocked
      ) : (
        <InputGroup className={cn(note && "bg-warning-soft")}>
          <InputGroupTextarea
            ref={field}
            id={id}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={note ? l.notePlaceholder : l.replyPlaceholder}
            aria-label={note ? l.note : l.replyField}
            aria-describedby={reader ? `${id}-reader` : undefined}
            className="max-h-36 min-h-14"
          />
          <InputGroupAddon align="block-end" className="pt-1">
            {!note && tools}
            <InputGroupButton type="submit" variant="default" size="sm" className="ml-auto" disabled={!text || sending}>
              {note ? (sending ? l.addingNote : l.addNote) : sending ? l.sending : l.send}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      )}
    </form>
  )
}
