import { useLayoutEffect, useRef, type ChangeEvent, type ComponentProps } from "react"
import { BracketsCurlyIcon } from "@phosphor-icons/react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "../ui/input-group"
import { PropSelect } from "./prop-select"

export interface VariableOption {
  /** Lo que se escribe entre llaves: `nombre` deja «{{nombre}}». */
  id: string
  label: string
  /** Un ejemplo de lo que saldrá. */
  hint?: string
  group?: string
}

export interface VariableFieldLabels {
  /** Cómo se llama el botón. Con varios campos juntos, que diga en cuál: «Insertar un dato en el asunto». */
  insert: string
}

export const DEFAULT_VARIABLE_FIELD_LABELS: VariableFieldLabels = { insert: "Insertar un dato" }

export interface VariableFieldProps
  extends Pick<ComponentProps<"textarea">, "id" | "rows" | "maxLength" | "placeholder" | "disabled" | "aria-label" | "aria-invalid" | "aria-describedby"> {
  value: string
  onChange: (text: string) => void
  /** Los datos que se rellenan solos. */
  options: VariableOption[]
  /** Un texto de varias líneas. */
  multiline?: boolean
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<VariableFieldLabels>
}

/** Un texto con datos que se rellenan solos: «Hola, {{nombre}}». El dato entra donde está el cursor. */
export function VariableField({ value, onChange, options, multiline = false, rows = 3, disabled, className, labels, ...props }: VariableFieldProps) {
  const { insert: label } = { ...DEFAULT_VARIABLE_FIELD_LABELS, ...labels }
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  // Hasta que se entra en el campo, el navegador dice que el cursor está al principio.
  const entered = useRef(false)
  const caret = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (caret.current !== null) field.current?.setSelectionRange(caret.current, caret.current)
    caret.current = null
  }, [value])

  const insert = (key: string) => {
    const { selectionStart, selectionEnd } = field.current!
    const [from, to] = entered.current ? [selectionStart, selectionEnd] : [value.length, value.length]
    const token = `{{${key}}}`
    caret.current = from + token.length
    onChange(value.slice(0, from) + token + value.slice(to))
  }

  const control = {
    ...props,
    ref: field,
    value,
    disabled,
    onFocus: () => {
      entered.current = true
    },
    onChange: (e: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => onChange(e.target.value),
  }
  const button = (
    <InputGroupButton size="icon-xs" disabled={disabled} aria-label={label}>
      <BracketsCurlyIcon />
    </InputGroupButton>
  )
  return (
    <InputGroup className={className}>
      {multiline ? <InputGroupTextarea rows={rows} {...control} /> : <InputGroupInput {...control} />}
      <InputGroupAddon align={multiline ? "block-end" : "inline-end"}>
        {disabled ? (
          button
        ) : (
          <PropSelect
            value={null}
            options={options}
            onChange={(key) => key && insert(key)}
            allowEmpty={false}
            align="end"
            emptyLabel={label}
            ariaLabel={label}
            trigger={button}
            finalFocus={field}
          />
        )}
      </InputGroupAddon>
    </InputGroup>
  )
}
