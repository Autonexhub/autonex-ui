import { BirdIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import {
  AssistantChat,
  AssistantChatActions,
  DEFAULT_ASSISTANT_CHAT_LABELS,
  type AssistantChatLabels,
  type AssistantChatProps,
} from "./assistant-chat";
import { AssistantComposer } from "./assistant-composer";

export type AssistantSidePanelLabels = AssistantChatLabels & {
  close: string;
  /** Saludo en reposo con el nombre de la organización. */
  greeting: (name: string) => string;
  /** Subtítulo en reposo. */
  subtitle: string;
};

export const DEFAULT_ASSISTANT_SIDE_PANEL_LABELS = {
  ...DEFAULT_ASSISTANT_CHAT_LABELS,
  close: "Cerrar",
  greeting: (name: string) => `¿Qué necesitas de ${name}?`,
  subtitle: "Pregunta por conversaciones o métricas de tu organización",
};

export interface AssistantSidePanelProps extends Omit<AssistantChatProps, "compact" | "labels"> {
  /** Nombre de la organización (saludo en reposo). Sin él no se puede escribir. */
  orgName?: string | null;
  /** Hay hilo en curso: se pinta el chat en vez del reposo. */
  active: boolean;
  onClose: () => void;
  labels?: Partial<AssistantSidePanelLabels>;
}

/**
 * Panel lateral de Rambo IA (presentacional, sin hooks de datos ni router).
 * Cabecera h-12 con el pájaro en la tinta del texto; en reposo, el pájaro
 * grande en lila (`text-ai`), saludo con la organización y la caja abajo.
 */
export function AssistantSidePanel({ orgName, active, onClose, labels, className, ...chat }: AssistantSidePanelProps) {
  const l = { ...DEFAULT_ASSISTANT_SIDE_PANEL_LABELS, ...labels };

  return (
    <aside
      aria-label={l.assistantName}
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-background shadow-elev",
        className,
      )}
    >
      {/* Misma altura que la cabecera de la tarjeta de contenido (h-12). */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <BirdIcon weight="light" className="size-[18px] shrink-0 text-foreground" />
        <span className="flex-1 truncate text-sm font-medium text-foreground">{l.assistantName}</span>
        {orgName && (
          <AssistantChatActions onOpenChats={chat.onOpenChats} onNewChat={chat.onReset} showNewChat={active} labels={l} />
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={l.close}>
              <XIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{l.close}</TooltipContent>
        </Tooltip>
      </header>

      {active ? (
        <AssistantChat compact className="flex-1" labels={l} {...chat} />
      ) : (
        // Reposo: saludo centrado y la caja de escribir abajo.
        <div className="flex min-h-0 flex-1 flex-col">
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyMedia className="text-ai">
                <BirdIcon weight="light" className="size-8" />
              </EmptyMedia>
              <EmptyTitle>{orgName ? l.greeting(orgName) : l.assistantName}</EmptyTitle>
              <EmptyDescription>{l.subtitle}</EmptyDescription>
            </EmptyHeader>
          </Empty>
          <div className="shrink-0 px-3 pb-3">
            <AssistantComposer onSend={chat.onSend} disabled={!orgName} voice={chat.voice} labels={l} />
            {chat.composerAddon && <div data-slot="assistant-composer-addon" className="mt-2">{chat.composerAddon}</div>}
            <p className="mt-2 text-center text-xs text-muted-foreground">{l.disclaimer}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
