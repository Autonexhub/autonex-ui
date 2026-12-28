import { formatNumber } from "./format"

/** «350000,5» → «350.000,5». Un cero delante no se cuenta: «0.350» se leería como 35 céntimos. */
export const groupThousands = (text: string, group = "."): string =>
  text.split(group).join("").replace(/^([-−]?)([1-9]\d*)/, (_, sign, whole) => sign + whole.replace(/\B(?=(\d{3})+$)/g, group))

/**
 * Lo escrito en un campo de números, con los puntos de los miles en su sitio a cada cifra y el cursor donde estaba. Sin
 * recolocarlos, al borrar la última cifra de «1.250» queda «1.25», que se lee como uno con veinticinco.
 *
 * @param before Lo que ponía antes.
 * @param input El campo, dentro de su `onChange`.
 * @param separators El de los miles y el de los decimales. Si no se dicen, los del idioma.
 */
export function retype(before: string, input: HTMLInputElement, separators = formatNumber(12345.6).replace(/\d/g, "")): string {
  const [group, decimal] = separators
  const at = input.selectionStart ?? input.value.length
  const count = (text: string) => text.split(group).length - 1

  let typed = input.value
  // El punto que se escribe a mano se deja, que puede ser el de los decimales. Si ya están los de los miles, lo es.
  if (before !== groupThousands(before, group)) return typed
  if (count(typed) > count(before) && typed !== groupThousands(typed, group)) {
    if (!count(before) || typed[at - 1] !== group) return typed
    typed = typed.slice(0, at - 1) + decimal + typed.slice(at)
  }
  const next = groupThousands(typed, group)
  if (next === input.value) return next

  const left = at - count(typed.slice(0, at))
  let position = 0
  for (let seen = 0; seen < left; position++) if (next[position] !== group) seen++
  input.value = next
  input.setSelectionRange(position, position)
  return next
}
