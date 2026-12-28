import { useId, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { CaretDownIcon, ChatTextIcon, NotePencilIcon } from "@phosphor-icons/react"
import { FieldDescription } from "../ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "../ui/input-group"
import { ChannelBadge, type ChannelBadgeProps, type ChannelType } from "./channel-badge"
import { PropSelect } from "./prop-select"
import { useAutoHeight } from "../../lib/use-auto-height"
import { cn } from "../../lib/utils"

/** Lo que se escribe: una respuesta, que le llega al cliente, o una nota, que solo ve el equipo. */
export type ReplyMode = "reply" | "note"

export interface ReplyComposerLabels {
  /** Del selector, para quien no ve la pantalla. Detrás va el modo elegido. */
  mode: string
  reply: string
  note: string
  /** Quién lo ve, debajo de cada modo en el menú. El de la nota es `noteHint`. */
  replyHint: string
  /** A quién le llega. Detrás va su canal: «a Anna Puig por WhatsApp». */
  to: (name: string) => string
  /** Lo mismo cuando no se sabe su nombre. */
  toClient: string
  from: (number: string) => string
  /** Los nombres de los canales. */
  channels?: ChannelBadgeProps["labels"]
  /** El campo, cuando se responde. En una nota es `note`. */
  replyField: string
  /** La caja vacía, con su nombre de pila. */
  writeTo: (name: string) => string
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
  replyHint: "Lo ve el cliente",
  to: (name) => `a ${name} por`,
  toClient: "al cliente por",
  from: (number) => `desde el ${number}`,
  replyField: "Respuesta",
  writeTo: (name) => `Escribe a ${name}…`,
  replyPlaceholder: "Escribe al cliente…",
  notePlaceholder: "Escribe una nota…",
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
  /** A quién le llega la respuesta, por dónde y, si hay varios números, desde cuál. */
  to?: { name?: string | null; channel: ChannelType; from?: string | null }
  /** Otra cosa que decir en ese sitio, si no basta con `to`. */
  hint?: ReactNode
  /** Por qué no se le puede responder nunca: «No tiene teléfono». «Responder» sale apagado en el menú, con el motivo debajo. */
  noReply?: string
  /** Ayudas para responder: respuestas guardadas, sugerir con IA. */
  tools?: ReactNode
  /** Por qué ahora no se le puede responder, en un `Alert`. Sale en el sitio de la caja, y la nota sigue a mano. */
  blocked?: ReactNode
  labels?: Partial<ReplyComposerLabels>
  className?: string
}

/**
 * Responder a un cliente o dejar una nota para el equipo, en la misma caja. Arriba, en una línea, qué se escribe y quién lo va
 * a leer. La nota va en ámbar, como luego en el hilo. Enter manda y Mayúsculas+Enter salta de línea.
 */
export function ReplyComposer({
  value, onValueChange, mode, onModeChange, onSend, sending = false, to, hint, noReply, tools, blocked, labels, className,
}: ReplyComposerProps) {
  const l = { ...DEFAULT_REPLY_COMPOSER_LABELS, ...labels }
  const reader = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const chosen = useRef(false)
  const note = mode === "note"
  const stopped = !note && Boolean(blocked)
  const text = value.trim()
  const name = to?.name?.trim()

  useAutoHeight(field, value)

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
  /** Al elegir se pasa a la caja, para escribir ya. Si el menú se cierra sin elegir, el foco vuelve a su botón. */
  const afterMenu = () => {
    const goes = chosen.current
    chosen.current = false
    return goes ? field.current : true
  }

  const what = note ? <><NotePencilIcon /> {l.note}</> : <><ChatTextIcon /> {l.reply}</>
  const recipient = to && (
    <>
      {name ? l.to(name) : l.toClient} <ChannelBadge channel={to.channel} labels={l.channels} />{" "}
      {to.from && l.from(to.from)}
    </>
  )

  return (
    <form data-mode={mode} onSubmit={onSubmit} className={cn(stopped && "flex flex-col gap-3", className)}>
      {/* El selector es siempre el mismo, con caja o sin ella: si se montara de nuevo al elegir, se perdería el foco. */}
      <InputGroup className={cn(note && "bg-warning-soft", stopped && "contents")}>
        <InputGroupAddon align="block-start" className={cn("flex-wrap gap-y-1", stopped && "p-0")}>
          {onModeChange ? (
            <PropSelect<ReplyMode>
              value={{ id: mode, label: note ? l.note : l.reply }}
              options={[
                { id: "reply", label: l.reply, icon: <ChatTextIcon />, hint: noReply ?? l.replyHint, disabled: Boolean(noReply) },
                { id: "note", label: l.note, icon: <NotePencilIcon />, hint: l.noteHint },
              ]}
              onChange={(next) => {
                if (!next || next === mode) return
                chosen.current = true
                onModeChange(next)
              }}
              allowEmpty={false}
              emptyLabel={l.mode}
              ariaLabel={`${l.mode}: ${note ? l.note : l.reply}`}
              finalFocus={afterMenu}
              trigger={
                <InputGroupButton className="-ml-1.5 text-foreground">
                  {what} <CaretDownIcon data-icon="inline-end" />
                </InputGroupButton>
              }
            />
          ) : (
            <InputGroupText>{what}</InputGroupText>
          )}
          <FieldDescription id={reader} className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            {note ? l.noteHint : !stopped && (hint ?? recipient)}
          </FieldDescription>
        </InputGroupAddon>
        {stopped ? (
          blocked
        ) : (
          <>
            <InputGroupTextarea
              ref={field}
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={note ? l.notePlaceholder : name ? l.writeTo(name.split(/\s+/)[0]) : l.replyPlaceholder}
              aria-label={note ? l.note : l.replyField}
              aria-describedby={reader}
              className="max-h-36 min-h-14"
            />
            <InputGroupAddon align="block-end" className="flex-wrap pt-1">
              {!note && tools}
              <InputGroupButton type="submit" variant="default" size="sm" className="ml-auto" disabled={!text || sending}>
                {note ? (sending ? l.addingNote : l.addNote) : sending ? l.sending : l.send}
              </InputGroupButton>
            </InputGroupAddon>
          </>
        )}
      </InputGroup>
    </form>
  )
}
