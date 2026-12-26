import { createContext, useContext } from "react"

/**
 * «Barra armada»: lo último que se pulsó fue la propia barra. Con ella armada, los Marcadores se abren al pasar el
 * ratón; si no, hace falta pulsar. Lo dice `SidebarShell`.
 */
export const SidebarArmedContext = createContext(false)

export const useSidebarArmed = () => useContext(SidebarArmedContext)
