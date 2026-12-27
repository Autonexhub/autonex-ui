import type { KeyboardEvent } from "react"

/**
 * Lo que le falta a un `CommandList` sin buscador. cmdk atiende el teclado desde el buscador y deja la lista fuera del
 * tabulador: sin buscador no se podría llegar a ella. Con esto el foco entra en la lista al abrir el desplegable, las
 * flechas la recorren, e Intro y Espacio eligen.
 */
export const keyboardList = {
  ref: (list: HTMLElement | null) => {
    if (list) list.tabIndex = 0
  },
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== " " || e.target !== e.currentTarget) return
    e.preventDefault()
    e.currentTarget.querySelector<HTMLElement>("[data-slot=command-item][data-selected=true]")?.click()
  },
}

/** Lleva el foco al buscador del `Command` o, si no lo hay, a su lista. */
export const focusList = (root: Element | null | undefined) =>
  root?.querySelector<HTMLElement>("[data-slot=command-input], [data-slot=command-list]")?.focus()
