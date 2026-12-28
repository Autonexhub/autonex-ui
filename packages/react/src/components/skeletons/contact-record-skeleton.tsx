import { DataList, DataRow } from "../molecules/data-list";
import { RecordColumns, type RecordColumnsProps } from "../molecules/record-columns";
import { Card, CardAction, CardContent, CardHeader } from "../ui/card";
import { Item, ItemActions, ItemContent, ItemFooter, ItemGroup, ItemMedia } from "../ui/item";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";

/** Título de una tarjeta y su botón, mientras cargan. */
const Header = ({ title, action = "w-24" }: { title: string; action?: string }) => (
  <CardHeader>
    <Skeleton className={`my-0.5 h-5 ${title}`} />
    <CardAction>
      <Skeleton className={`h-8 rounded-full ${action}`} />
    </CardAction>
  </CardHeader>
);

/** Lo de dentro de «Resumen de conversaciones» mientras carga: el resumen, el sentimiento y los temas. */
export const ConversationInsightsBodySkeleton = () => (
  <div className="flex flex-col gap-3" aria-busy="true">
    <div className="flex flex-col">
      {["w-full", "w-11/12", "w-3/4"].map((width) => (
        <Skeleton key={width} className={`my-0.5 h-4 ${width}`} />
      ))}
    </div>
    <div className="flex items-center gap-2">
      <Skeleton className="size-4 rounded-full" />
      <Skeleton className="my-0.5 h-4 w-28" />
    </div>
    <div className="flex flex-wrap gap-1">
      {["w-16", "w-24", "w-20"].map((width) => (
        <Skeleton key={width} className={`h-5 ${width}`} />
      ))}
    </div>
    <Skeleton className="h-4 w-32" />
  </div>
);

/** La tarjeta «Resumen de conversaciones» entera mientras carga. */
export const ConversationInsightsCardSkeleton = () => (
  <Card size="sm">
    <Header title="w-48" action="w-8" />
    <CardContent>
      <ConversationInsightsBodySkeleton />
    </CardContent>
  </Card>
);

/**
 * La ficha de un contacto mientras carga, en sus tres columnas: quién es y sus datos; el resumen de conversaciones y la
 * actividad; y a la derecha lo que sabe el agente, los negocios, las tareas y las listas.
 */
export const ContactRecordSkeleton = ({ storageKey }: Pick<RecordColumnsProps, "storageKey">) => (
  <div aria-busy="true" className="h-full">
    <RecordColumns
      storageKey={storageKey}
      left={
        <Card size="sm">
          <Header title="w-24" action="w-8" />
          <Separator />
          <CardContent className="flex flex-col gap-4">
            <Item className="flex-nowrap p-0">
              <ItemMedia>
                <Skeleton className="size-10 rounded-full" />
              </ItemMedia>
              <ItemContent>
                <Skeleton className="h-5.5 w-3/4" />
                <Skeleton className="h-5 w-16" />
              </ItemContent>
            </Item>
            <Separator />
            <DataList>
              {["w-16", "w-14", "w-24", "w-14", "w-12", "w-10", "w-32"].map((width, i) => (
                <DataRow key={i} label={<Skeleton className={`my-0.5 h-4 ${width}`} />}>
                  <Skeleton className="h-4 w-28" />
                </DataRow>
              ))}
            </DataList>
          </CardContent>
        </Card>
      }
      center={
        <>
          <ConversationInsightsCardSkeleton />
          <Card size="sm">
            <Header title="w-24" />
            <CardContent>
              <ItemGroup className="gap-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <Item key={i} variant="outline" size="sm" role="listitem">
                    <ItemMedia className="self-start">
                      <Skeleton className="size-4 rounded-full" />
                    </ItemMedia>
                    <ItemContent>
                      <Skeleton className="h-4 w-1/3" />
                      <div className="flex flex-col">
                        <Skeleton className="my-0.5 h-4 w-full" />
                        <Skeleton className="my-0.5 h-4 w-2/3" />
                      </div>
                    </ItemContent>
                    <ItemActions className="self-start">
                      <Skeleton className="h-4 w-8" />
                    </ItemActions>
                    <ItemFooter>
                      <Skeleton className="h-5 w-24" />
                    </ItemFooter>
                  </Item>
                ))}
              </ItemGroup>
            </CardContent>
          </Card>
        </>
      }
      right={
        <>
          <Card size="sm">
            <CardHeader>
              <Skeleton className="my-0.5 h-5 w-44" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-col">
                <Skeleton className="my-0.5 h-4 w-full" />
                <Skeleton className="my-0.5 h-4 w-2/3" />
              </div>
              <Skeleton className="h-4 w-32" />
            </CardContent>
          </Card>
          {[1, 2, 1].map((rows, card) => (
            <Card key={card} size="sm">
              <Header title="w-20" />
              <CardContent className="flex flex-col gap-2">
                {Array.from({ length: rows }, (_, i) => (
                  <Skeleton key={i} className="h-17 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </>
      }
    />
  </div>
);
