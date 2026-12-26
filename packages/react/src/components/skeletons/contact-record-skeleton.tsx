import { Card, CardAction, CardContent, CardHeader } from "../ui/card";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia } from "../ui/item";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";

/** Título de una tarjeta y su botón, mientras cargan. */
const Header = ({ title }: { title: string }) => (
  <CardHeader>
    <Skeleton className={`h-5 ${title}`} />
    <CardAction>
      <Skeleton className="h-5 w-14" />
    </CardAction>
  </CardHeader>
);

/** Lo de dentro de «Resumen de conversaciones» mientras carga: el resumen, el sentimiento y los temas. */
export const ConversationInsightsBodySkeleton = () => (
  <div className="flex flex-col gap-3" aria-busy="true">
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-3/4" />
    </div>
    <div className="flex items-center gap-2">
      <Skeleton className="size-4 rounded-full" />
      <Skeleton className="h-4 w-28" />
    </div>
    <div className="flex flex-wrap gap-1">
      {["w-16", "w-24", "w-20"].map((width) => (
        <Skeleton key={width} className={`h-5 ${width}`} />
      ))}
    </div>
  </div>
);

/** La tarjeta «Resumen de conversaciones» entera mientras carga. */
export const ConversationInsightsCardSkeleton = () => (
  <Card size="sm">
    <Header title="w-48" />
    <CardContent>
      <ConversationInsightsBodySkeleton />
    </CardContent>
  </Card>
);

/**
 * La ficha de un contacto mientras carga, con sus tres columnas: quién es y sus propiedades; el resumen de
 * conversaciones y la actividad; y a la derecha el resumen para el agente, los negocios, las tareas y las listas.
 */
export const ContactRecordSkeleton = () => (
  <div
    aria-busy="true"
    className="grid grid-cols-1 items-start gap-6 xl:min-h-[420px] xl:flex-1 xl:grid-cols-[340px_minmax(0,1fr)_340px] xl:items-stretch"
  >
    <div className="xl:h-full xl:overflow-hidden">
      <Card size="sm">
        <CardHeader>
          <Skeleton className="h-4 w-24" />
        </CardHeader>
        <Separator />
        <CardContent className="flex flex-col gap-4">
          <Item className="flex-nowrap p-0">
            <ItemMedia>
              <Skeleton className="size-12 rounded-full" />
            </ItemMedia>
            <ItemContent>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-20" />
            </ItemContent>
          </Item>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-5 w-52" />
          </div>
          <Separator />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-28" />
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="grid grid-cols-[110px_1fr] items-center gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>

    <div className="flex min-w-0 flex-col gap-6 xl:h-full xl:overflow-hidden">
      <ConversationInsightsCardSkeleton />
      <Card size="sm">
        <Header title="w-24" />
        <CardContent>
          <ItemGroup className="gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Item key={i} variant="outline" size="sm" role="listitem">
                <ItemMedia>
                  <Skeleton className="size-8 rounded-full" />
                </ItemMedia>
                <ItemContent>
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </ItemContent>
                <ItemActions>
                  <Skeleton className="h-4 w-12" />
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </CardContent>
      </Card>
    </div>

    <div className="flex flex-col gap-6 xl:h-full xl:overflow-hidden">
      <Card size="sm">
        <Header title="w-44" />
        <CardContent className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
      {[3, 2, 1].map((rows) => (
        <Card key={rows} size="sm">
          <Header title="w-20" />
          <CardContent className="flex flex-col gap-2">
            {Array.from({ length: rows }, (_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);
