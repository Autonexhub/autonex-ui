import { Bubble, BubbleContent } from "../ui/bubble";
import { Message, MessageContent } from "../ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller";
import { cn } from "../../lib/utils";
import { AssistantReply, type AssistantReplyActions, type AssistantReplyLabels } from "./assistant-reply";
import type { AssistantStep, AssistantThreadMessage } from "./types";

export interface AssistantThreadProps extends AssistantReplyActions {
  messages: AssistantThreadMessage[];
  /** Se espera la respuesta: al final salen los pasos o, si aún no hay, «Pensando». */
  pending?: boolean;
  /** Lo que va haciendo en el turno en marcha. */
  steps?: AssistantStep[];
  thinkingWord?: string;
  /** Panel lateral: menos aire. */
  compact?: boolean;
  labels: Required<AssistantReplyLabels>;
}

/** Entrada del mensaje enviado: el `slide-up` del chat de shadcn (10 px, 260 ms y su misma curva). */
const ENTER = "animate-in fade-in-0 slide-in-from-bottom-2.5 duration-260 ease-[cubic-bezier(0.16,1,0.3,1)]";

/**
 * El hilo, como el Chat de shadcn: la pregunta nueva sube arriba y la respuesta se escribe debajo sin mover lo que se
 * está leyendo. Un chat guardado se abre por su última pregunta.
 */
export function AssistantThread({ messages, pending = false, steps, thinkingWord, compact = false, labels, ...actions }: AssistantThreadProps) {
  // El turno en marcha es una fila más: al llegar la respuesta ocupa su sitio y los pasos se pliegan donde estaban.
  const rows: (AssistantThreadMessage | undefined)[] = pending ? [...messages, undefined] : messages;

  return (
    <MessageScrollerProvider key={messages[0]?.id} autoScroll defaultScrollPosition="last-anchor">
      <MessageScroller>
        <MessageScrollerViewport
          aria-label="Mensajes"
          className={cn(
            "scrollbar-gutter-both",
            // En el panel la cabecera no tiene línea: también se desvanece arriba. El original solo lo hace abajo.
            compact ? "scroll-fade-y! px-4 [--scroll-fade-mask:initial]!" : "px-10",
          )}
        >
          <MessageScrollerContent
            aria-busy={pending || undefined}
            className={cn("mx-auto w-full max-w-3xl gap-6", compact ? "py-4" : "py-6")}
          >
            {rows.map((m, i) => {
              const prev = messages[i - 1];
              if (m?.role === "user") {
                return (
                  <MessageScrollerItem
                    key={m.id}
                    messageId={m.id}
                    scrollAnchor
                    className={cn(pending && i === messages.length - 1 && ENTER)}
                  >
                    <Message align="end" data-role="user">
                      <MessageContent>
                        <Bubble align="end">
                          <BubbleContent className="whitespace-pre-wrap">{m.content}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                );
              }
              const id = `despues-${prev?.id}`;
              return (
                <MessageScrollerItem key={id} messageId={id}>
                  <AssistantReply
                    message={m}
                    steps={steps}
                    thinkingWord={thinkingWord}
                    showHeader={prev?.role !== "assistant"}
                    last={i === rows.length - 1}
                    labels={labels}
                    {...actions}
                  />
                </MessageScrollerItem>
              );
            })}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
