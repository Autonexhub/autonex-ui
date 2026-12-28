import type { ReactNode } from "react"
import { cn } from "../../lib/utils"
import { AutonexLogo } from "../navigation/autonex-logo"
import { EmptyMedia } from "../ui/empty"

export interface PublicPageProps {
  /** El de Autonex, si no se dice otro. */
  logo?: ReactNode
  /** Arriba a la derecha: claro u oscuro, el idioma. */
  actions?: ReactNode
  /** La dirección de una foto para la mitad derecha, como en la pantalla de entrar. En el móvil no sale. */
  image?: string
  icon?: ReactNode
  /** Qué se hace aquí o qué ha pasado. Lo demás va debajo, en una columna estrecha. Sin él, el centro es de lo que se le ponga, con su propio título. */
  title?: ReactNode
  description?: ReactNode
  /** Abajo del todo: «© 2026 Autonex». */
  footer?: ReactNode
  /** Un formulario, un botón o la página entera. */
  children?: ReactNode
}

/**
 * Lo que ve alguien de fuera, o quien aún no ha entrado: el logotipo arriba y lo demás en el centro. Es el bloque `login-02`
 * de shadcn/ui.
 */
export function PublicPage({ logo, actions, image, icon, title, description, footer, children }: PublicPageProps) {
  return (
    <div className={cn("grid min-h-svh", image && "lg:grid-cols-2")}>
      <div className="flex min-w-0 flex-col gap-6 p-6 md:p-10">
        <header className={cn("flex items-center gap-4", actions ? "justify-between" : "justify-center md:justify-start")}>
          {logo ?? <AutonexLogo className="h-4" />}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
        <main className="flex flex-1 flex-col items-center justify-center gap-6">
          {title ? (
            <div className="flex w-full max-w-sm flex-col gap-6">
              <div className="flex flex-col items-center gap-1 text-center">
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {description && <p className="text-sm text-balance text-muted-foreground">{description}</p>}
              </div>
              {children}
            </div>
          ) : (
            children
          )}
        </main>
        {footer && <footer className="text-center text-xs text-muted-foreground">{footer}</footer>}
      </div>
      {image && (
        <div className="relative hidden bg-muted lg:block">
          {/* Así, donde no se ve tampoco se descarga. */}
          <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </div>
      )}
    </div>
  )
}
