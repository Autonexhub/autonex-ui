import { Card, CardContent, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

/** El título de la ficha de un servicio con sus etiquetas: familia, tipo y estado. */
export const ServiceDetailHeaderSkeleton = () => (
  <div className="flex flex-wrap items-center gap-2" aria-busy="true">
    <Skeleton className="h-8 w-56" />
    <Skeleton className="h-5 w-40" />
    <Skeleton className="h-5 w-16" />
    <Skeleton className="h-5 w-14" />
  </div>
);

/** Las tres tarjetas de la ficha de un servicio: datos, precios por centro y tarifa, y quién lo presta. */
export const ServiceDetailSkeleton = () => (
  <div className="flex flex-col gap-6" aria-busy="true">
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-16" />
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        ))}
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex w-36 flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-9 w-full rounded-3xl" />
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-36" />
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </CardContent>
    </Card>
  </div>
);
