import { useCallback, useId, type Ref, type RefCallback } from "react"

/** Un menú, una lista o un calendario se llama como el botón que lo abre, o como su título si lo lleva. */
function nameByTrigger(content: HTMLElement, id: string) {
  if (!content.isConnected || content.hasAttribute("aria-label") || content.hasAttribute("aria-labelledby")) return
  if (content.getAttribute("role") === "presentation") return
  const after = (element: Element) => {
    element.id ||= id
    content.setAttribute("aria-labelledby", element.id)
  }
  const title = content.querySelector("[data-slot=popover-title]")
  if (title) return after(title)
  const trigger = content.id && content.ownerDocument.querySelector<HTMLButtonElement>(`[aria-controls="${content.id}"]`)
  if (!trigger) return
  const given = ["aria-labelledby", "aria-label"].find((name) => trigger.hasAttribute(name))
  if (given) content.setAttribute(given, trigger.getAttribute(given)!)
  else if (trigger.labels?.length) after(trigger.labels[0])
  // Un campo sin nombre no lo da: de él, Chrome lee lo elegido.
  else if (trigger.getAttribute("role") !== "combobox") after(trigger)
}

/** La `ref` de lo que se abre desde un botón: le da nombre para un lector de pantalla si no lo trae. */
export function useNameByTrigger<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  const id = useId()
  return useCallback<RefCallback<T>>(
    (node) => {
      // Base UI le dice al campo cuál es su lista después de montarla.
      if (node) queueMicrotask(() => nameByTrigger(node, id))
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref, id],
  )
}
