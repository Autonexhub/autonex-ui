import type { ComponentProps, ReactNode } from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item"
import { cn } from "../../lib/utils"

export interface PanelBlocksProps {
  /** `steps`, partes que pasan una detrás de otra: las une una línea. `topics`, temas sin orden: tarjetas sueltas. */
  variant: "steps" | "topics"
  children: ReactNode
  className?: string
}

/** Un panel largo, por bloques que se abren. Cerrado, un bloque dice lo que lleva puesto; abierto, para qué es. */
export function PanelBlocks({ variant, children, className }: PanelBlocksProps) {
  return (
    <div data-variant={variant} className={cn("group/panel-blocks flex flex-col gap-3 data-[variant=steps]:gap-4", className)}>
      {children}
    </div>
  )
}

export interface PanelBlockLabels {
  pending: string
}

export const DEFAULT_PANEL_BLOCK_LABELS: PanelBlockLabels = { pending: "Pendiente" }

export interface PanelBlockProps extends Pick<ComponentProps<typeof Collapsible>, "open" | "defaultOpen" | "onOpenChange"> {
  icon: ReactNode
  /** Corto y nominal: «Destinatarios», «Opciones de envío». */
  title: string
  /** Lo que lleva puesto, o lo que falta: «Nombre y teléfono». Se lee con el bloque cerrado. */
  summary: ReactNode
  /** Para qué es. Se lee con el bloque abierto. */
  description: ReactNode
  /** Falta algo para poder guardarlo o usarlo. */
  pending?: boolean
  labels?: Partial<PanelBlockLabels>
  /** Sus campos. Con el bloque cerrado no están en la página: lo escrito lo guarda quien lo usa. */
  children: ReactNode
}

export function PanelBlock({ icon, title, summary, description, pending = false, labels, children, ...collapsible }: PanelBlockProps) {
  const l = { ...DEFAULT_PANEL_BLOCK_LABELS, ...labels }
  return (
    <Collapsible asChild {...collapsible}>
      <section
        data-slot="panel-block"
        className={cn(
          "group/panel-block relative rounded-2xl border bg-card",
          // La línea que une un paso con el siguiente, de icono a icono.
          "group-data-[variant=steps]/panel-blocks:not-last:after:absolute group-data-[variant=steps]/panel-blocks:not-last:after:top-[calc(100%+1px)] group-data-[variant=steps]/panel-blocks:not-last:after:left-8.5 group-data-[variant=steps]/panel-blocks:not-last:after:h-4 group-data-[variant=steps]/panel-blocks:not-last:after:w-px group-data-[variant=steps]/panel-blocks:not-last:after:bg-border",
        )}
      >
        <h3 className="flex">
          <CollapsibleTrigger className="flex w-full min-w-0 items-center gap-3.5 rounded-2xl border border-transparent px-4 py-3.5 text-left text-sm transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30">
            <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted [&>svg]:size-4.5">
              {icon}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="leading-snug font-medium">{title}</span>
              {/* Las dos en el mismo sitio: al abrir, una se va y la otra entra. */}
              <span className="grid font-normal text-muted-foreground *:col-start-1 *:row-start-1 *:transition-[opacity,visibility,max-height] *:duration-200 *:ease-out">
                <span className="truncate group-data-[state=open]/panel-block:invisible group-data-[state=open]/panel-block:opacity-0">
                  {summary}
                </span>
                <span className="invisible max-h-[1lh] overflow-hidden opacity-0 group-data-[state=open]/panel-block:visible group-data-[state=open]/panel-block:max-h-[4lh] group-data-[state=open]/panel-block:opacity-100">
                  {description}
                </span>
              </span>
            </span>
            {pending && <Badge variant="warning">{l.pending}</Badge>}
            <CaretDownIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/panel-block:rotate-180"
            />
          </CollapsibleTrigger>
        </h3>
        <CollapsibleContent>
          <div className="flex flex-col gap-6 px-4 pt-2 pb-5">{children}</div>
        </CollapsibleContent>
      </section>
    </Collapsible>
  )
}

/** Una lista dentro de un bloque: filas separadas por una línea. Si se ordenan, `SortableList` en su lugar. */
export function PanelRows({ className, ...props }: ComponentProps<"div">) {
  return <div role="list" className={cn("flex flex-col", className)} {...props} />
}

export interface PanelRowLabels {
  edit: (title: string) => string
}

export const DEFAULT_PANEL_ROW_LABELS: PanelRowLabels = { edit: (title) => `Editar ${title}` }

export interface PanelRowProps extends Omit<ComponentProps<typeof Collapsible>, "title" | "asChild"> {
  /** El asa para ordenarla: un `SortableHandle`, con la fila dentro de un `SortableItem`. */
  handle?: ReactNode
  title: string
  description?: ReactNode
  /** A la derecha, antes de la flecha: una casilla, un botón. */
  actions?: ReactNode
  labels?: Partial<PanelRowLabels>
}

/**
 * Una fila de esa lista. Al abrirse, sus campos siguen en ella, alineados con el nombre y hasta el borde del bloque: sin caja, sin
 * borde y sin fondo, que son lo mismo que su fila. Sin campos (`children`), no se abre.
 */
export function PanelRow({ handle, title, description, actions, labels, children, className, ...props }: PanelRowProps) {
  const l = { ...DEFAULT_PANEL_ROW_LABELS, ...labels }
  return (
    <Collapsible role="listitem" className={cn("not-last:border-b data-dragging:rounded-2xl data-dragging:border-transparent", className)} {...props}>
      <Item size="xs" className="px-0">
        {handle && (
          <ItemMedia className="group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center">
            {handle}
          </ItemMedia>
        )}
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          {description && <ItemDescription>{description}</ItemDescription>}
        </ItemContent>
        <ItemActions>
          {actions}
          {children && (
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={l.edit(title)}
                // Su flecha, debajo de la del bloque.
                className="group/caret -mr-2 aria-expanded:bg-transparent hover:aria-expanded:bg-muted"
              >
                <CaretDownIcon className="transition-transform duration-200 group-aria-expanded/caret:rotate-180" />
              </Button>
            </CollapsibleTrigger>
          )}
        </ItemActions>
      </Item>
      {children && (
        <CollapsibleContent>
          {/* Con asa, a la altura del nombre: 8,5 es lo que mide (6) con su separación (2,5), y el píxel, el borde de la fila. */}
          <div className={cn("flex flex-col gap-6 pt-2 pb-6", handle && "pl-[calc(--spacing(8.5)+1px)]")}>{children}</div>
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}
