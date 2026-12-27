import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { StatCardGridSkeleton } from "../molecules/stat-card";

interface VoiceMetricsSkeletonProps {
  /** Cuántas cifras trae la página: 4 en texto y WhatsApp, 5 en voz, 6 en todas. */
  kpiCount?: 4 | 5 | 6;
  /** Los títulos de verdad de las gráficas: se leen desde el principio. */
  titles?: { hourly?: string; left?: string; right?: string };
}

/** Una gráfica mientras carga: su título y el sitio que ocupará. */
export const ChartSkeleton = ({ title, height = 280 }: { title: string; height?: number }) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <Skeleton style={{ height }} />
    </CardContent>
  </Card>
);

/** Una página de métricas mientras carga: las cifras y tres gráficas. */
export const VoiceMetricsSkeleton = ({ kpiCount = 5, titles }: VoiceMetricsSkeletonProps) => (
  <div className="flex flex-col gap-6" aria-busy="true">
    <StatCardGridSkeleton count={kpiCount} />
    <ChartSkeleton title={titles?.hourly ?? (kpiCount === 6 ? "Uso por horas (por canal)" : "Uso por horas")} height={288} />
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ChartSkeleton title={titles?.left ?? "Idiomas más usados"} />
      <ChartSkeleton title={titles?.right ?? "Temas principales"} />
    </div>
  </div>
);
