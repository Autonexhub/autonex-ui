import type { ReactNode } from "react";
import { PlusIcon, SidebarSimpleIcon } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import type { AssistantVoiceController } from "./assistant-voice-bar";
import { AssistantComposer, DEFAULT_ASSISTANT_COMPOSER_LABELS, type AssistantComposerLabels } from "./assistant-composer";
import { DEFAULT_ASSISTANT_REPLY_LABELS, type AssistantReplyLabels } from "./assistant-reply";
import { AssistantThread, type AssistantThreadProps } from "./assistant-thread";

export interface AssistantChatActionsLabels {
  /** Botón/tooltip del historial. */
  chats: string;
  /** Botón/tooltip de chat nuevo. */
  newChat: string;
}

export const DEFAULT_ASSISTANT_CHAT_ACTIONS_LABELS: AssistantChatActionsLabels = {
  chats: "Chats",
  newChat: "Nueva conversación",
};

export interface AssistantChatActionsProps {
  /** Abre el panel de Chats (historial). Sin él, el botón no se pinta. */
  onOpenChats?: () => void;
  /** Vacía el hilo y empieza un chat nuevo. */
  onNewChat: () => void;
  /** Oculta el botón "+" donde no aporta (en HOME ya estás en un chat nuevo). */
  showNewChat?: boolean;
  labels?: Partial<AssistantChatActionsLabels>;
  className?: string;
}

/**
 * Par de botones de SOLO ICONO arriba a la derecha del área del asistente:
 * panel de historial (`SidebarSimple`) y chat nuevo (`Plus`). Sin texto visible:
 * `aria-label` + Tooltip. Requiere un `TooltipProvider` ascendente.
 */
export function AssistantChatActions({
  onOpenChats,
  onNewChat,
  showNewChat = true,
  labels,
  className,
}: AssistantChatActionsProps) {
  const l = { ...DEFAULT_ASSISTANT_CHAT_ACTIONS_LABELS, ...labels };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {onOpenChats && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onOpenChats}
              aria-label={l.chats}
              data-testid="assistant-chats-trigger"
            >
              <SidebarSimpleIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{l.chats}</TooltipContent>
        </Tooltip>
      )}
      {showNewChat && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onNewChat}
              aria-label={l.newChat}
              data-testid="assistant-new-chat"
            >
              <PlusIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{l.newChat}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

export type AssistantChatLabels = AssistantChatActionsLabels &
  AssistantComposerLabels &
  AssistantReplyLabels & {
    /** Aviso bajo la caja de escritura. */
    disclaimer: string;
  };

export const DEFAULT_ASSISTANT_CHAT_LABELS = {
  ...DEFAULT_ASSISTANT_CHAT_ACTIONS_LABELS,
  ...DEFAULT_ASSISTANT_COMPOSER_LABELS,
  ...DEFAULT_ASSISTANT_REPLY_LABELS,
  disclaimer: "Asistente puede cometer errores. Comprueba la información importante.",
};

export interface AssistantChatProps extends Omit<AssistantThreadProps, "labels"> {
  onSend: (question: string) => void;
  onReset: () => void;
  /** Abre el panel de Chats (historial). Sin él, el botón no se pinta. */
  onOpenChats?: () => void;
  /** Panel lateral derecho: menos aire y sin la fila de botones. */
  compact?: boolean;
  /** Se pinta bajo la caja de entrada (controles propios de la app). */
  composerAddon?: ReactNode;
  /** Dictado: micro dentro de la caja, ondas mientras se habla, el texto vuelve a la caja. */
  voice?: AssistantVoiceController;
  labels?: Partial<AssistantChatLabels>;
  className?: string;
}

/**
 * La conversación con el asistente: los dos botones de icono (historial y chat nuevo) arriba a la derecha, el hilo con
 * su scroll y la caja de escribir fija abajo. Ocupa el alto del contenedor (`h-full`, nunca 100vh).
 */
export function AssistantChat({
  onSend,
  onReset,
  onOpenChats,
  onOption = (option) => onSend(option.label),
  compact = false,
  composerAddon,
  voice,
  labels,
  className,
  ...thread
}: AssistantChatProps) {
  const l = { ...DEFAULT_ASSISTANT_CHAT_LABELS, ...labels };

  return (
    <div data-slot="assistant-chat" className={cn("flex h-full min-h-0 flex-col", className)}>
      {!compact && (
        <div className="flex shrink-0 items-center justify-end px-10 pt-4">
          <AssistantChatActions onOpenChats={onOpenChats} onNewChat={onReset} labels={l} />
        </div>
      )}

      <div className="min-h-0 flex-1">
        <AssistantThread compact={compact} onOption={onOption} labels={l} {...thread} />
      </div>

      <div className={cn("shrink-0 pt-2", compact ? "px-3 pb-3" : "px-10 pb-6")}>
        <div className="mx-auto w-full max-w-3xl">
          <AssistantComposer className={cn(compact && "bg-background")} onSend={onSend} disabled={thread.pending} autoFocus voice={voice} labels={l} />
          {composerAddon && <div data-slot="assistant-composer-addon" className="mt-2">{composerAddon}</div>}
          <p className="mt-2 text-center text-xs text-muted-foreground">{l.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
