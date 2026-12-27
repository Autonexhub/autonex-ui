import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface PageProps {
  title: ReactNode;
  /** Una frase en gris: para qué es la página. O una pieza que ya la pinta, como `FreshnessLine`. */
  description?: ReactNode;
  /** Las acciones de la página, a la derecha del título. */
  actions?: ReactNode;
  /** Las pestañas: `Tabs` o, si envuelve la página, su `TabsList`. Si no caben, se desplazan dentro de su hueco. */
  tabs?: ReactNode;
  /** Filtros sueltos (fechas, centro), a la derecha de las pestañas. Si no caben, bajan a la línea siguiente. */
  filters?: ReactNode;
  /** Ocupa el alto de la ventana: un tablero o un calendario, que se desplazan por dentro de su propio marco. */
  fill?: boolean;
  children?: ReactNode;
}

/** Una página, con sus márgenes, su título y sus acciones: lo de dentro no pone ninguno. Va en `AppShell`. */
export function Page({ title, description, actions, tabs, filters, fill = false, children }: PageProps) {
  return (
    <div className={cn("flex flex-col gap-6 px-4 py-6 md:px-10", fill && "h-full")}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {typeof description === "string" ? <p className="text-sm text-muted-foreground">{description}</p> : description}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {(tabs || filters) && (
        <div data-slot="page-tabs" className="flex flex-wrap items-center justify-between gap-3">
          {tabs && <div className="scroll-fade-x scrollbar-none max-w-full min-w-0 overflow-x-auto">{tabs}</div>}
          {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
