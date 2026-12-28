import { DataList, DataRow } from "../molecules/data-list";
import { AudioPlayerSkeleton } from "../molecules/skeletons";
import { Item, ItemContent, ItemMedia } from "../ui/item";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";
import { ChatMessagesSkeleton } from "./chat-messages-skeleton";

interface ConversationDetailSkeletonProps {
  /** Con `voice` se deja además el sitio del reproductor. */
  channel?: string;
  /** Una prueba solo tiene fecha, reproductor y mensajes. */
  modoPrueba?: boolean;
}

/** El resumen de una conversación mientras carga: quién es, el audio si es una llamada, el resumen, las notas y los datos. */
export const ConversationDetailSkeleton = ({ channel, modoPrueba = false }: ConversationDetailSkeletonProps) => {
  const player = channel === "voice" && <AudioPlayerSkeleton />;

  if (modoPrueba) {
    return (
      <div className="flex h-full flex-col" aria-busy="true">
        <div className="flex shrink-0 flex-col gap-4 p-6">
          <Skeleton className="h-6 w-44" />
          {player}
        </div>
        <Separator />
        <div className="p-6">
          <ChatMessagesSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-3">
        <Item className="p-0">
          <ItemMedia>
            <Skeleton className="size-9 rounded-full" />
          </ItemMedia>
          <ItemContent>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-28" />
          </ItemContent>
        </Item>
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-24" />
        </div>
      </div>

      {player}

      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>

      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-16 w-full" />
      </div>

      <div className="flex flex-col gap-1">
        <Skeleton className="h-4 w-20" />
        <DataList>
          {["w-16", "w-20", "w-24", "w-28", "w-14"].map((width) => (
            <DataRow key={width} label={<Skeleton className={`my-0.5 h-4 ${width}`} />}>
              <Skeleton className="h-4 w-28" />
            </DataRow>
          ))}
        </DataList>
      </div>
    </div>
  );
};
