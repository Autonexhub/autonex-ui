import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  HourlyChart,
  LanguageDistributionChart,
  StatCard,
  StatCardGrid,
  Tabs,
  TabsList,
  TabsTrigger,
  TooltipProvider,
  TopicsBubbleChart,
} from '@autonexhub/react';

const meta: Meta = {
  title: '4-Templates/MetricsPage',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'La página de métricas: el título, el canal, las cifras (`StatCardGrid`) y cada gráfica en su `Card`. Mientras carga, `VoiceMetricsSkeleton` ocupa el mismo sitio.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const Chart = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

const hours = Array.from({ length: 24 }, (_, hour) => {
  const peak = Math.round(20 * Math.exp(-(((hour - 13) / 4) ** 2)));
  return { hour, voice: peak, web: Math.round(peak * 0.6), whatsapp: Math.round(peak * 0.8), instagram: hour % 4 === 0 ? Math.round(peak * 0.2) : 0 };
});

function MetricsPage() {
  const [channel, setChannel] = useState('all');
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6 px-4 py-6 md:px-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Métricas</h1>
          <p className="text-sm text-muted-foreground">Cómo van tus conversaciones este mes</p>
        </div>

        <Tabs value={channel} onValueChange={setChannel}>
          <div className="scroll-fade-x scrollbar-none overflow-x-auto">
            <TabsList variant="line">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="voice">Teléfono</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
              <TabsTrigger value="web">Web</TabsTrigger>
              <TabsTrigger value="instagram">Instagram</TabsTrigger>
            </TabsList>
          </div>
        </Tabs>

        <StatCardGrid>
          <StatCard label="Conversaciones" value="1.234" delta={{ text: '+12 %', good: true }} hint="frente al mes pasado" />
          <StatCard label="Resueltas sin ayuda" value="87 %" delta={{ text: '+5 puntos', good: true }} hint="frente al mes pasado" />
          <StatCard label="Duración media" value="3 min 24 s" delta={{ text: '−16 s' }} hint="frente al mes pasado" />
          <StatCard label="Pasadas a una persona" value="96" delta={{ text: '+14', good: false }} hint="frente al mes pasado" />
        </StatCardGrid>

        <Chart title="Conversaciones por hora">
          <HourlyChart data={hours} />
        </Chart>
        <div className="grid gap-4 lg:grid-cols-2">
          <Chart title="Reparto por idioma">
            <LanguageDistributionChart
              data={[
                { lang: 'es', cnt: 820 },
                { lang: 'ca', cnt: 245 },
                { lang: 'en', cnt: 137 },
                { lang: 'fr', cnt: 32 },
              ]}
            />
          </Chart>
          <Chart title="Temas principales">
            <TopicsBubbleChart
              height={320}
              data={[
                { name: 'Citas', count: 150 },
                { name: 'Horarios', count: 80 },
                { name: 'Precios', count: 65 },
                { name: 'Ubicación', count: 45 },
                { name: 'Servicios', count: 40 },
                { name: 'Cancelaciones', count: 25 },
              ]}
            />
          </Chart>
        </div>
      </div>
    </TooltipProvider>
  );
}

export const Pagina: Story = { name: 'Página', render: () => <MetricsPage /> };
