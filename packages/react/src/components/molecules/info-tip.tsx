import type { ReactNode } from "react";
import { Info } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

/**
 * La «i» que explica una cifra o un nombre sin ponerlo como etiqueta. Va pegada al texto y, sin contenido, no
 * pinta nada. Necesita un `TooltipProvider` por encima.
 */
export function InfoTip({ children, label, className }: { children?: ReactNode; label: string; className?: string }) {
  if (!children) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-xs" aria-label={label} className={cn("-my-1 text-muted-foreground", className)}>
          <Info className="size-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="whitespace-pre-line">{children}</TooltipContent>
    </Tooltip>
  );
}
