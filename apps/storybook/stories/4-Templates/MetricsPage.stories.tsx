import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChannelStackedHourlyChart,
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

const Chart = ({ title, children }: { title?: string; children: ReactNode }) => (
  <Card>
    {title && (
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
    )}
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
      <div className="flex flex-col gap-6 px-10 py-6">
        <div>
          <h1 className="text-2xl font-semibold">Métricas</h1>
          <p className="text-sm text-muted-foreground">Cómo van tus conversaciones este mes</p>
        </div>

        <Tabs value={channel} onValueChange={setChannel}>
          <TabsList>
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="voice">Teléfono</TabsTrigger>
            <TabsTrigger value="web">Web</TabsTrigger>
            <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
            <TabsTrigger value="instagram">Instagram</TabsTrigger>
          </TabsList>
        </Tabs>

        <StatCardGrid>
          <StatCard label="Conversaciones" value="1.234" delta={{ text: '+12 %', good: true }} hint="frente al mes pasado" />
          <StatCard label="Resueltas sin ayuda" value="87 %" delta={{ text: '+5 puntos', good: true }} hint="frente al mes pasado" />
          <StatCard label="Duración media" value="3 min 24 s" delta={{ text: '−16 s' }} hint="frente al mes pasado" />
          <StatCard label="Pasadas a una persona" value="96" delta={{ text: '+14', good: false }} hint="frente al mes pasado" />
        </StatCardGrid>

        <Chart>
          <ChannelStackedHourlyChart data={hours} />
        </Chart>
        <div className="grid gap-4 lg:grid-cols-2">
          <Chart>
            <LanguageDistributionChart
              data={[
                { lang: 'es', cnt: 820 },
                { lang: 'ca', cnt: 245 },
                { lang: 'en', cnt: 137 },
                { lang: 'fr', cnt: 32 },
              ]}
              total={1234}
            />
          </Chart>
          <Chart title="Temas principales">
            <TopicsBubbleChart
              height={320}
              data={[
                { name: 'Citas', count: 150, percentage: 35, color: '' },
                { name: 'Horarios', count: 80, percentage: 19, color: '' },
                { name: 'Precios', count: 65, percentage: 15, color: '' },
                { name: 'Ubicación', count: 45, percentage: 10, color: '' },
                { name: 'Servicios', count: 40, percentage: 9, color: '' },
                { name: 'Cancelaciones', count: 25, percentage: 6, color: '' },
              ]}
            />
          </Chart>
        </div>
      </div>
    </TooltipProvider>
  );
}

export const Pagina: Story = { name: 'Página', render: () => <MetricsPage /> };
