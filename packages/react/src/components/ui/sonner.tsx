import { useTheme } from "next-themes"
import { Toaster as Sonner, toast, type ToasterProps } from "sonner"
import { CheckCircleIcon, InfoIcon, WarningIcon, XCircleIcon, SpinnerIcon } from "@phosphor-icons/react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      // Autonex: cómo se llama su zona para quien no ve la pantalla (el original dice «Notifications»)
      containerAriaLabel="Avisos"
      // Autonex: el recuadro es el de `Alert`: sus esquinas, entero de su color suave y sin borde, con el icono relleno
      // y el título en el color y el texto en tinta (el original es una caja blanca con borde y las esquinas a 7 px)
      richColors
      icons={{
        success: (
          <CheckCircleIcon weight="fill" className="size-4" />
        ),
        info: (
          <InfoIcon weight="fill" className="size-4" />
        ),
        warning: (
          <WarningIcon weight="fill" className="size-4" />
        ),
        error: (
          <XCircleIcon weight="fill" className="size-4" />
        ),
        loading: (
          <SpinnerIcon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--border-radius": "var(--radius-2xl)",
          "--normal-bg": "var(--muted)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "transparent",
          "--info-bg": "var(--muted)",
          "--info-text": "var(--foreground)",
          "--info-border": "transparent",
          // En oscuro el color suave es transparente: debajo va el fondo de los menús. Y el de la letra se lee por
          // `--text-color-…` porque Sonner tiene sus propias `--success-text` y `--warning-text`.
          "--success-bg": "linear-gradient(var(--success-soft), var(--success-soft)), var(--popover)",
          "--success-text": "var(--text-color-success)",
          "--success-border": "transparent",
          "--warning-bg": "linear-gradient(var(--warning-soft), var(--warning-soft)), var(--popover)",
          "--warning-text": "var(--text-color-warning)",
          "--warning-border": "transparent",
          "--error-bg": "linear-gradient(var(--destructive-soft), var(--destructive-soft)), var(--popover)",
          "--error-text": "var(--text-color-destructive)",
          "--error-border": "transparent",
          "--toast-icon-margin-start": "0px",
          "--toast-svg-margin-start": "0px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast px-4! py-3! text-sm!",
          icon: "mt-0.5 self-start",
          description: "text-foreground!",
          // Autonex: los botones, como `Button` en `xs`: `outline` el que hace algo y `ghost` el que lo deja
          actionButton:
            "rounded-4xl! border! border-border! bg-background! px-2.5! text-foreground! hover:bg-muted! focus-visible:ring-3! focus-visible:ring-ring/30! dark:bg-transparent! dark:hover:bg-input/30!",
          cancelButton:
            "rounded-4xl! bg-transparent! px-2.5! text-foreground! hover:bg-foreground/5! focus-visible:ring-3! focus-visible:ring-ring/30!",
        },
      }}
      {...props}
    />
  )
}

// Autonex: se reexporta `toast` para que la app y el Toaster usen la misma copia de sonner
export { Toaster, toast }
