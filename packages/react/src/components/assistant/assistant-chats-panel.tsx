import { useEffect, useRef, useState } from "react";
import { DotsThreeIcon, MagnifyingGlassIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { cover } from "../../lib/cover";
import { cn } from "../../lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "../ui/empty";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "../ui/item";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../ui/sheet";
import { Skeleton } from "../ui/skeleton";
import type { AssistantChatListItem } from "./types";

export interface AssistantChatsPanelLabels {
  title: string;
  /** Quién los ve y cuánto duran. */
  privacy: string;
  searchPlaceholder: string;
  newChat: string;
  error: string;
  retry: string;
  emptySearch: string;
  empty: string;
  options: (title: string) => string;
  rename: string;
  nameAria: string;
  delete: string;
  unknownAuthor: string;
  deleteTitle: string;
  deleteDescription: (title: string) => string;
  cancel: string;
  close: string;
  expand: string;
  collapse: string;
  resize: string;
}

export const DEFAULT_ASSISTANT_CHATS_PANEL_LABELS: AssistantChatsPanelLabels = {
  title: "Chats",
  privacy: "Los ve todo tu equipo y se borran a los 30 días.",
  searchPlaceholder: "Buscar en los chats…",
  newChat: "Nueva conversación",
  error: "No se han podido cargar los chats",
  retry: "Reintentar",
  emptySearch: "Ningún chat coincide con la búsqueda",
  empty: "Todavía no hay chats",
  options: (title) => `Opciones de ${title}`,
  rename: "Cambiar el nombre",
  nameAria: "Nombre del chat",
  delete: "Borrar",
  unknownAuthor: "Alguien del equipo",
  deleteTitle: "¿Borrar este chat?",
  deleteDescription: (title) => `Se borrará «${title}» para todo el equipo. No se puede deshacer.`,
  cancel: "Cancelar",
  close: "Cerrar",
  expand: "Ampliar",
  collapse: "Reducir",
  resize: "Ancho del panel",
};

type ChatId = string | number;

export interface AssistantChatsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Los chats que se ven: quien los trae ya los ha filtrado con `query`. */
  chats: AssistantChatListItem[];
  loading?: boolean;
  error?: boolean;
  /** Vuelve a pedir la lista. Sin él, el error no tiene botón. */
  onRetry?: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  onRename: (id: ChatId, title: string) => void | Promise<void>;
  onDelete: (id: ChatId) => void | Promise<void>;
  /** El que está abierto en el hilo. */
  activeChatId?: ChatId | null;
  onSelect: (id: ChatId) => void;
  onNewChat?: () => void;
  /** Dónde se monta; por defecto, en la tarjeta de contenido de la app. */
  container?: HTMLElement | null;
  labels?: Partial<AssistantChatsPanelLabels>;
}

/** Los chats guardados del asistente, en un panel a la derecha: buscar, abrir, cambiar el nombre y borrar. */
export function AssistantChatsPanel({
  open, onOpenChange, chats, loading = false, error = false, onRetry, query, onQueryChange, onRename, onDelete, activeChatId,
  onSelect, onNewChat, container, labels,
}: AssistantChatsPanelProps) {
  const l = { ...DEFAULT_ASSISTANT_CHATS_PANEL_LABELS, ...labels };
  const [renaming, setRenaming] = useState<ChatId | null>(null);
  // El chat se queda puesto mientras la pregunta se cierra: si no, su nombre desaparecería antes que ella.
  const [deleting, setDeleting] = useState<AssistantChatListItem>();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!open) setRenaming(null);
  }, [open]);

  const empty = error ? l.error : query ? l.emptySearch : l.empty;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
        <SheetContent
          side="right"
          inline
          container={container}
          closeLabel={l.close}
          expandLabel={l.expand}
          collapseLabel={l.collapse}
          resizeLabel={l.resize}
          // El foco, al panel: en el buscador abriría el teclado del móvil encima de la lista.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus({ preventScroll: true });
          }}
          // Escape mientras se cambia un nombre solo deja el nombre como estaba.
          onEscapeKeyDown={(e) => renaming !== null && e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>{l.title}</SheetTitle>
            <SheetDescription>{l.privacy}</SheetDescription>
          </SheetHeader>

          <div className="px-6 pt-4 pb-2">
            <InputGroup>
              <InputGroupAddon>
                <MagnifyingGlassIcon />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder={l.searchPlaceholder}
                aria-label={l.searchPlaceholder}
              />
            </InputGroup>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2.5">
            {loading && chats.length === 0 ? (
              <ItemGroup aria-hidden="true">
                {["w-3/4", "w-1/2", "w-2/3"].map((width) => (
                  <Item key={width} size="sm">
                    <ItemContent className="gap-2">
                      <Skeleton className={`h-4 ${width}`} />
                      <Skeleton className="h-3 w-1/3" />
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>
            ) : error || chats.length === 0 ? (
              <Empty className="p-6">
                <EmptyHeader>
                  <EmptyTitle>{empty}</EmptyTitle>
                </EmptyHeader>
                {error && onRetry && (
                  <EmptyContent>
                    <Button variant="outline" size="sm" onClick={onRetry}>
                      {l.retry}
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : (
              <ItemGroup>
                {chats.map((chat) =>
                  renaming === chat.id ? (
                    <RenameField
                      key={chat.id}
                      title={chat.title}
                      label={l.nameAria}
                      onDone={(title) => {
                        setRenaming(null);
                        if (title && title !== chat.title) void onRename(chat.id, title);
                      }}
                    />
                  ) : (
                    <Item key={chat.id} role="listitem" size="sm" className="relative hover:bg-muted has-aria-current:bg-muted">
                      <ItemContent className="min-w-0">
                        <ItemTitle className="flex w-full">
                          {/* Se pulsa toda la fila; el menú queda encima. */}
                          <button
                            type="button"
                            aria-current={String(activeChatId ?? "") === String(chat.id) || undefined}
                            onClick={() => onSelect(chat.id)}
                            className={cn(cover, "truncate after:rounded-2xl")}
                          >
                            {chat.title}
                          </button>
                        </ItemTitle>
                        <ItemDescription className="line-clamp-1">
                          {[chat.author || l.unknownAuthor, chat.date].filter(Boolean).join(", ")}
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions className="relative">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label={l.options(chat.title)}>
                              <DotsThreeIcon weight="bold" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                              <DropdownMenuItem onSelect={() => setRenaming(chat.id)}>
                                <PencilSimpleIcon />
                                {l.rename}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => {
                                  setDeleting(chat);
                                  setAsking(true);
                                }}
                              >
                                <TrashIcon />
                                {l.delete}
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </ItemActions>
                    </Item>
                  ),
                )}
              </ItemGroup>
            )}
          </div>

          {onNewChat && (
            <SheetFooter>
              <Button variant="outline" onClick={onNewChat}>
                <PlusIcon data-icon="inline-start" />
                {l.newChat}
              </Button>
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{l.deleteDescription(deleting?.title ?? "")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => deleting && void onDelete(deleting.id)}>
              {l.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** El nombre, para escribirlo en la misma fila: se guarda con Intro o al salir del campo, y Escape lo deja como estaba. */
function RenameField({ title, label, onDone }: { title: string; label: string; onDone: (title?: string) => void }) {
  const done = useRef(false);
  const finish = (next?: string) => {
    if (done.current) return;
    done.current = true;
    onDone(next?.trim());
  };
  return (
    <div role="listitem" className="px-1 py-2.5">
      <Input
        autoFocus
        defaultValue={title}
        aria-label={label}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={(e) => finish(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish(e.currentTarget.value);
          if (e.key === "Escape") finish();
        }}
      />
    </div>
  );
}
