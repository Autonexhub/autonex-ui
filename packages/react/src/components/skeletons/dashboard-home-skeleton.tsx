import { Skeleton } from "../ui/skeleton";

/** La página de Rambo mientras carga: el saludo, la caja de escribir en el centro exacto de la pantalla y el aviso debajo. */
export function DashboardHomeSkeleton() {
  return (
    <div className="grid min-h-full flex-1 grid-cols-1 grid-rows-[1fr_auto_1fr] items-center justify-items-center" aria-busy="true">
      <div className="flex max-w-full flex-col items-center gap-4 self-end pb-10">
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="h-5 w-104 max-w-full" />
      </div>
      <Skeleton className="h-24 w-full max-w-2xl rounded-3xl" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full self-start" />
    </div>
  );
}
