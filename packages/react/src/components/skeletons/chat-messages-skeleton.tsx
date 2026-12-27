import { Message, MessageAvatar, MessageContent } from "../ui/message";
import { Skeleton } from "../ui/skeleton";

// Anchos fijos: si cambiaran en cada pintado, los mensajes bailarían mientras cargan.
const MESSAGES = [
  { align: "start", width: "w-52" },
  { align: "end", width: "w-64" },
  { align: "start", width: "w-40" },
  { align: "end", width: "w-56" },
  { align: "start", width: "w-60" },
] as const;

/** Un hilo de mensajes mientras carga. */
export const ChatMessagesSkeleton = () => (
  <div className="flex flex-col gap-6" aria-busy="true">
    {MESSAGES.map(({ align, width }, i) => (
      <Message key={i} align={align}>
        <MessageAvatar>
          <Skeleton className="size-8 rounded-full" />
        </MessageAvatar>
        <MessageContent>
          <Skeleton className={`h-10 max-w-full rounded-3xl ${width}`} />
        </MessageContent>
      </Message>
    ))}
  </div>
);
