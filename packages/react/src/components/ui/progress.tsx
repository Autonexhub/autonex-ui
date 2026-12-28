"use client"

import * as React from "react"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

function Progress({
  className,
  value,
  mark,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  mark?: number
}) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      // Autonex: pasa `value`, que el original se deja, para que un lector de pantalla diga por dónde va
      value={value}
      className={cn(
        "relative flex h-3 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="size-full flex-1 bg-primary transition-all"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
      {/* Autonex: con `mark`, de 0 a 100, una raya en ese punto: lo que tocaría llevar hoy, el mínimo… Qué es se escribe al lado */}
      {mark !== undefined && (
        <span
          data-slot="progress-mark"
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground ring-2 ring-background"
          style={{ left: `${mark}%` }}
        />
      )}
    </ProgressPrimitive.Root>
  )
}

export { Progress }
