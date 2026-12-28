import { useState, type ComponentProps, type ComponentType } from "react"
import { formatNumber, parseNumber } from "../../lib/format"
import { retype } from "../../lib/retype"
import { Input } from "../ui/input"

type InputProps = ComponentProps<typeof Input>

export interface NumberInputProps extends Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> {
  /** El número como lo guarda la app: «1250.5». Vacío, si no hay. */
  value: string
  /** Vacío también si lo escrito no es un número, que sale en rojo. */
  onChange: (value: string) => void
  /** Los decimales que lleva al salir del campo cuando no es entero: 2 en un precio. Si no se dice, los escritos. */
  decimals?: number
  /** Deja escribir números negativos. */
  negative?: boolean
  /** `InputGroupInput`, si va con su unidad al lado. */
  as?: ComponentType<InputProps>
}

const read = (text: string) => String(parseNumber(text) ?? "")

/**
 * Un número o un importe, escrito como se lee en el resto de la app: «1.250,50». No es el campo de números del navegador,
 * que lee los puntos y las comas por su cuenta: «1.250» sería 1,25 y, con el navegador en inglés, «48,5» serían 485.
 */
export function NumberInput({ value, onChange, decimals, negative = false, as: Control = Input, onBlur, "aria-invalid": invalid, ...props }: NumberInputProps) {
  const write = (saved: string) => {
    const number = Number(saved)
    if (saved.trim() === "" || Number.isNaN(number)) return saved
    return formatNumber(number, { minimumFractionDigits: Number.isInteger(number) ? 0 : decimals, maximumFractionDigits: decimals ?? 20 })
  }
  const [text, setText] = useState(() => write(value))
  // Mientras se escribe manda lo escrito: «48,» es 48, pero sin quitarle la coma.
  const shown = read(text) === value ? text : write(value)
  // Un signo o una coma sueltos son un número a medias, no un error.
  const started = /\d/.test(shown)
  const wrong = started && read(shown) === ""

  return (
    <Control
      {...props}
      type="text"
      inputMode="decimal"
      aria-invalid={invalid || wrong || undefined}
      value={shown}
      onChange={(e) => {
        const typed = retype(shown, e.target).replace(negative ? /[^\d.,\s−-]/g : /[^\d.,\s]/g, "")
        setText(typed)
        onChange(read(typed))
      }}
      onBlur={(e) => {
        const written = write(value)
        if (!wrong && shown !== written) {
          setText(written)
          // Lo que se ve es lo que se guarda, también si se han escrito más decimales de la cuenta.
          if (Number(read(written)) !== Number(value)) onChange(read(written))
        }
        onBlur?.(e)
      }}
    />
  )
}
