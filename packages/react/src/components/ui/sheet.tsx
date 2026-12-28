import * as React from "react"
import { cn } from "cn"
import { Dialog as SheetPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { ArrowsInSimpleIcon, ArrowsOutSimpleIcon, XIcon } from "@phosphor-icons/react"
import { usePanelWidth } from "@/hooks/use-panel-width"
import { useReturnFocus } from "@/hooks/use-return-focus"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/30 duration-100 supports-backdrop-filter:backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeLabel = "Cerrar",
  inline = false,
  size = "default",
  expandLabel = "Ampliar",
  collapseLabel = "Reducir",
  resizeLabel = "Ancho del panel",
  container,
  style,
  onFocusOutside,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  /** Autonex: `closeLabel`, el texto accesible del botón de cerrar. */
  closeLabel?: string
  /**
   * Autonex: `inline`, un panel que no tapa la página, para ver un elemento con
   * su lista viva detrás. Va con `<Sheet modal={false}>` y se cierra con la equis,
   * Esc o un clic fuera. Se monta en la tarjeta de `AppShell`, o en `container`.
   * La cabecera y los botones quedan fijos, y en el móvil ocupa toda la pantalla.
   */
  inline?: boolean
  /** Autonex: `size`, el ancho con `inline`: 440 px para rellenar, 560 con `lg` para leer y 900 con `xl` para dos columnas. */
  size?: "default" | "lg" | "xl"
  /**
   * Autonex: `expandLabel`, `collapseLabel` y `resizeLabel`, los textos para ampliar un panel con `inline`: con el
   * botón de al lado de la equis, arrastrando su borde o con las flechas, hasta 960 px. Se recuerda el último ancho.
   */
  expandLabel?: string
  collapseLabel?: string
  resizeLabel?: string
  container?: HTMLElement | null
}) {
  const panel = usePanelWidth(size, { default: 440, lg: 560, xl: 900 }[size], side)
  const [host, setHost] = React.useState<HTMLElement | null>(null)
  // Autonex: al cerrar, el foco vuelve a donde estaba aunque se abra desde el código; desde un menú, tampoco se le escapa.
  const returnFocus = useReturnFocus(props)

  React.useLayoutEffect(() => {
    if (!inline) return
    setHost(
      container ??
        document.querySelector<HTMLElement>("[data-shell-panel-host]") ??
        document.body
    )
  }, [inline, container])

  // Hasta conocer el host no se pinta: evita un fotograma colgando de body.
  if (inline && !host) return null

  return (
    <SheetPortal container={inline ? host : undefined}>
      {!inline && <SheetOverlay />}
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        data-size={size}
        data-inline={inline || undefined}
        className={cn(
          "fixed z-50 flex flex-col bg-popover bg-clip-padding text-sm text-popover-foreground shadow-xl transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10",
          inline && [
            "group/sheet-inline overflow-hidden shadow-lg outline-none data-[side=left]:w-full data-[side=left]:border-0 data-[side=left]:sm:max-w-none data-[side=right]:w-full data-[side=right]:border-0 data-[side=right]:sm:max-w-none",
            "md:absolute md:z-40 md:max-w-[calc(100%-1rem)]! md:rounded-xl md:data-[side=left]:inset-y-2 md:data-[side=left]:left-2 md:data-[side=left]:h-auto md:data-[side=left]:border md:data-[side=right]:inset-y-2 md:data-[side=right]:right-2 md:data-[side=right]:h-auto md:data-[side=right]:border",
            "md:data-[side=left]:w-(--panel-width) md:data-[side=right]:w-(--panel-width)",
          ],
          className
        )}
        style={
          inline
            ? ({ "--panel-width": `${panel.width}px`, ...style } as React.CSSProperties)
            : style
        }
        onFocusOutside={(event) => {
          onFocusOutside?.(event)
          if (inline) event.preventDefault()
        }}
        {...props}
        {...returnFocus}
      >
        {children}
        {inline && (
          <>
            <Button
              variant="ghost"
              className={cn(
                "absolute top-4 right-4 hidden md:inline-flex",
                showCloseButton && "right-13"
              )}
              size="icon-sm"
              onClick={panel.toggle}
            >
              {panel.expanded ? <ArrowsInSimpleIcon /> : <ArrowsOutSimpleIcon />}
              <span className="sr-only">
                {panel.expanded ? collapseLabel : expandLabel}
              </span>
            </Button>
            <div
              {...panel.handleProps}
              aria-label={resizeLabel}
              className={cn(
                "absolute inset-y-0 z-10 hidden w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:w-0.5 after:bg-ring after:opacity-0 after:transition-opacity hover:after:opacity-50 focus-visible:after:opacity-100 active:after:opacity-100 md:block",
                side === "left" ? "right-0 after:right-0" : "left-0 after:left-0"
              )}
            />
          </>
        )}
        {showCloseButton && (
          <SheetPrimitive.Close data-slot="sheet-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-4 right-4 bg-secondary"
              size="icon-sm"
            >
              <XIcon
              />
              <span className="sr-only">{closeLabel}</span>
            </Button>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex flex-col gap-1.5 p-6 group-data-inline/sheet-inline:border-b group-data-inline/sheet-inline:py-5 group-data-inline/sheet-inline:pr-14 md:group-data-inline/sheet-inline:pr-24",
        className
      )}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col gap-2 p-6 group-data-inline/sheet-inline:flex-row group-data-inline/sheet-inline:items-center group-data-inline/sheet-inline:justify-end group-data-inline/sheet-inline:border-t group-data-inline/sheet-inline:py-4",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetOverlay,
  SheetPortal,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
