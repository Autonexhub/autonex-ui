import { useId, useMemo, useState, type ClipboardEvent, type KeyboardEvent } from "react"
import { foldText } from "../../lib/fold"
import { cn } from "../../lib/utils"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "../ui/combobox"
import { FieldError } from "../ui/field"

/** Alguien a quien elegir por su nombre: una persona, un departamento. */
export interface EmailsFieldOption {
  /** Lo que se guarda en vez de un correo: «departamento:4». */
  id: string
  label: string
  /** Su correo, o por qué no se puede elegir. */
  hint?: string
  group?: string
  disabled?: boolean
}

export interface EmailsFieldLabels {
  placeholder: string
  /** Lo escrito, encima de las personas y los departamentos. */
  add: string
  noResults: string
  /** El aspa de cada etiqueta: «Quitar ana@ejemplo.com». */
  remove: string
  wrong: (texts: string[]) => string
}

export const DEFAULT_EMAILS_FIELD_LABELS: EmailsFieldLabels = {
  placeholder: "Ej.: recepcion@ejemplo.com",
  add: "Añadir",
  noResults: "No está en la lista. Escribe el correo entero.",
  remove: "Quitar",
  wrong: (texts) =>
    texts.length === 1
      ? `«${texts[0]}» no es un correo. Escríbelo entero, como ana@ejemplo.com.`
      : `No son correos: ${texts.join(", ")}. Escríbelos enteros, como ana@ejemplo.com.`,
}

export interface EmailsFieldProps {
  /** Correos y, con `options`, los `id` de quien se haya elegido. */
  value: string[]
  onChange: (value: string[]) => void
  /** A quién se puede elegir por su nombre. Sin ellas, solo correos. */
  options?: EmailsFieldOption[]
  /** Para la `FieldLabel` de su campo. */
  id?: string
  disabled?: boolean
  "aria-label"?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<EmailsFieldLabels>
}

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>.]{2,}$/

/** Los correos de lo escrito o pegado, en minúsculas, y lo que no lo es. */
function readEmails(text: string): { emails: string[]; wrong: string[] } {
  // «Ana Gil <ana@ejemplo.com>», como lo copian los programas de correo.
  const parts = text.replace(/[^,;<>\n]*<([^\s<>]+@[^\s<>]+)>/g, " $1 ").split(/[\s,;]+/).filter(Boolean)
  return { emails: parts.filter((p) => EMAIL.test(p)).map((p) => p.toLowerCase()), wrong: parts.filter((p) => !EMAIL.test(p)) }
}

/**
 * Varios correos en un campo, cada uno en su etiqueta. Se escriben de uno en uno o se pegan todos a la vez, y el que no es un
 * correo se queda escrito para arreglarlo. Con `options`, también se eligen personas y departamentos por su nombre.
 */
export function EmailsField({
  value,
  onChange,
  options = [],
  id,
  disabled = false,
  "aria-label": ariaLabel,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  className,
  labels,
}: EmailsFieldProps) {
  const l = { ...DEFAULT_EMAILS_FIELD_LABELS, ...labels }
  const errorId = useId()
  const anchor = useComboboxAnchor()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [wrong, setWrong] = useState<string[]>([])

  const groups = useMemo(() => {
    const typed = readEmails(text).emails.map((email): EmailsFieldOption => ({ id: email, label: email }))
    const names = [...new Set(options.map((o) => o.group ?? ""))]
    return [{ name: l.add, items: typed }, ...names.map((name) => ({ name, items: options.filter((o) => (o.group ?? "") === name) }))].filter((g) => g.items.length > 0)
  }, [text, options, l.add])

  const change = (next: string[]) => onChange([...new Set(next)])
  const add = (raw: string) => {
    const read = readEmails(raw)
    if (read.emails.length > 0) change([...value, ...read.emails])
    setText(read.wrong.join(", "))
    setWrong(read.wrong)
  }
  const write = (next: string) => {
    setWrong([])
    if (/[,;\s]$/.test(next) && next.includes("@")) add(next)
    else setText(next)
  }
  const paste = (e: ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text")
    if (!pasted.includes("@")) return
    e.preventDefault()
    add(`${text} ${pasted}`)
  }
  const enter = (e: KeyboardEvent & { preventBaseUIHandler?: () => void }) => {
    if (e.key !== "Enter" || !text.trim()) return
    // Con algo a medias, Intro lo añade o dice qué le falta: no manda el formulario.
    e.preventDefault()
    if (options.length > 0 && !text.includes("@")) return
    e.preventBaseUIHandler?.()
    add(text)
  }
  // Si hay a quién elegir, lo escrito sin arroba era una búsqueda.
  const leave = () => (options.length > 0 && !text.includes("@") ? setText("") : add(text))

  return (
    <>
      <Combobox
        multiple
        autoHighlight
        items={groups}
        disabled={disabled}
        open={open && options.length > 0}
        onOpenChange={setOpen}
        value={value.map((v): EmailsFieldOption => options.find((o) => o.id === v) ?? { id: v, label: v })}
        onValueChange={(chosen: EmailsFieldOption[]) => {
          change(chosen.map((o) => o.id))
          setText("")
          setWrong([])
        }}
        isItemEqualToValue={(a: EmailsFieldOption, b: EmailsFieldOption) => a.id === b.id}
        itemToStringLabel={(o: EmailsFieldOption) => o.label}
        filter={(o: EmailsFieldOption, query: string) => !options.includes(o) || foldText(`${o.label} ${o.hint ?? ""}`).includes(foldText(query.trim()))}
        inputValue={text}
        onInputValueChange={(next, { reason }) => reason === "input-change" && write(next)}
      >
        <ComboboxChips ref={anchor} className={cn("w-full", disabled && "opacity-50", className)}>
          <ComboboxValue>
            {(chosen: EmailsFieldOption[]) => (
              <>
                {chosen.map((o) => (
                  <ComboboxChip key={o.id} aria-label={o.label} showRemove={!disabled} removeLabel={l.remove}>
                    {o.label}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  aria-label={ariaLabel}
                  aria-invalid={invalid || wrong.length > 0 || undefined}
                  aria-describedby={[describedBy, wrong.length > 0 && errorId].filter(Boolean).join(" ") || undefined}
                  placeholder={chosen.length > 0 ? undefined : l.placeholder}
                  inputMode="email"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  onPaste={paste}
                  onKeyDown={enter}
                  onBlur={leave}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{l.noResults}</ComboboxEmpty>
          <ComboboxList>
            {(group: (typeof groups)[number]) => (
              <ComboboxGroup key={group.name} items={group.items}>
                {group.name && <ComboboxLabel>{group.name}</ComboboxLabel>}
                <ComboboxCollection>
                  {(o: EmailsFieldOption) => (
                    <ComboboxItem key={o.id} value={o} disabled={o.disabled}>
                      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2.5">
                        <span className="max-w-full truncate">{o.label}</span>
                        {o.hint && <span className="max-w-full truncate text-xs font-normal text-muted-foreground">{o.hint}</span>}
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {wrong.length > 0 && <FieldError id={errorId}>{l.wrong(wrong)}</FieldError>}
    </>
  )
}
