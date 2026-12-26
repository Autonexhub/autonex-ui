import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, useSidebar } from "../ui/sidebar"
import { SidebarArmedContext } from "./sidebar-armed"

export interface SidebarShellProps {
  /** Los módulos, en `SidebarGroup` con su `SidebarMenu`. */
  children: ReactNode
  /** Solo en el móvil: `WorkspaceSwitcher`, que en escritorio va en `RealmRail`. */
  header?: ReactNode
  /** Al pie: `QuotaCard`. */
  footer?: ReactNode
  /** Solo en el móvil, al pie del todo: `UserMenu`, que en escritorio va en `RealmRail`. */
  account?: ReactNode
  ariaLabel?: string
  /** Clave con la que se recuerda por dónde iba la lista (p. ej. el contexto activo). */
  scrollKey?: string
  className?: string
}

// La app vuelve a montar la barra en cada página: sin esto, la lista saltaría arriba al pulsar un módulo.
const scrollPositions = new Map<string, number>()

/**
 * La lista de módulos: una tarjeta que flota junto a `RealmRail` y que, plegada, se guarda debajo de él. En el móvil es
 * el panel del `Sidebar` original y se cierra al ir a otra página.
 */
export function SidebarShell({
  children,
  header,
  footer,
  account,
  ariaLabel = "Módulos",
  scrollKey = "default",
  className,
}: SidebarShellProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const card = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => setArmed(!!card.current?.contains(e.target as Node))
    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
  }, [])

  const restoreScroll = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) el.scrollTop = scrollPositions.get(scrollKey) ?? 0
    },
    [scrollKey],
  )

  return (
    <div
      ref={card}
      className="relative z-10 shrink-0"
      onClick={(e) => {
        if (isMobile && (e.target as HTMLElement).closest("a")) setOpenMobile(false)
      }}
    >
      <Sidebar
        variant="floating"
        className={cn(
          "absolute h-full pl-0 *:data-[slot=sidebar-inner]:bg-background",
          // Guardada no se puede llegar a sus enlaces con el teclado.
          "transition-[left,right,width,visibility] group-data-[collapsible=offcanvas]:invisible",
          className,
        )}
      >
        {isMobile && header && <SidebarHeader>{header}</SidebarHeader>}
        <SidebarContent
          ref={restoreScroll}
          role="navigation"
          aria-label={ariaLabel}
          className="scroll-fade-y scroll-fade-6"
          onScroll={(e) => scrollPositions.set(scrollKey, e.currentTarget.scrollTop)}
        >
          <SidebarArmedContext.Provider value={armed}>{children}</SidebarArmedContext.Provider>
        </SidebarContent>
        {(footer || (isMobile && account)) && (
          <SidebarFooter>
            {footer}
            {isMobile && account}
          </SidebarFooter>
        )}
      </Sidebar>
    </div>
  )
}
