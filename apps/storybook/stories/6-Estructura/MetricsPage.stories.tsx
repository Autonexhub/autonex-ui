import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MapPin } from '@phosphor-icons/react';
import type { DateRange } from 'react-day-picker';
import {
  BarChart,
  ChartCard,
  DateRangeFilter,
  DonutChart,
  FilterPopover,
  HourlyChart,
  formatDay,
  formatMoney,
  Page,
  StatCard,
  StatCardGrid,
  Tabs,
  TabsList,
  TabsTrigger,
  TooltipProvider,
  TopicsBubbleChart,
} from '@autonexhub/react';

const meta: Meta = {
  title: 'Estructura/MetricsPage',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'La página de métricas: el título, el canal y, a su derecha, los filtros (todo en `Page`), las cifras (`StatCardGrid`) y cada gráfica en su `ChartCard`. ' +
          'Mientras carga, `VoiceMetricsSkeleton` ocupa el sitio de las cifras y de las gráficas.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const hours = Array.from({ length: 24 }, (_, hour) => {
  const peak = Math.round(20 * Math.exp(-(((hour - 13) / 4) ** 2)));
  return { hour, voice: peak, web: Math.round(peak * 0.6), whatsapp: Math.round(peak * 0.8), instagram: hour % 4 === 0 ? Math.round(peak * 0.2) : 0 };
});

const days = [22, 31, 28, 35, 41, 12, 8, 26, 33, 30, 37, 44, 15, 9].map((calls, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, '0')}`,
  calls,
  bookings: Math.round(calls * 0.3),
  cost: calls * 0.42,
}));

function MetricsPage() {
  const [channel, setChannel] = useState('all');
  const [dates, setDates] = useState<DateRange | undefined>({ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) });
  const [locations, setLocations] = useState<string[]>([]);
  return (
    <TooltipProvider>
      <Page
        title="Métricas"
        description="Cómo van tus conversaciones este mes"
        tabs={
          <Tabs value={channel} onValueChange={setChannel}>
            <TabsList>
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="voice">Teléfono</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
              <TabsTrigger value="web">Web</TabsTrigger>
              <TabsTrigger value="instagram">Instagram</TabsTrigger>
            </TabsList>
          </Tabs>
        }
        filters={
          <>
            <DateRangeFilter align="end" date={dates} onDateChange={setDates} />
            <FilterPopover
              align="end"
              label="Centro"
              icon={<MapPin />}
              showValue
              options={['Centro Norte', 'Centro Sur'].map((name) => ({ id: name, label: name }))}
              selected={locations}
              onChange={setLocations}
            />
          </>
        }
      >
        <StatCardGrid>
          <StatCard label="Conversaciones" value="1.234" delta={{ text: '+12 %', good: true }} hint="frente al mes pasado" />
          <StatCard label="Resueltas sin ayuda" value="87 %" delta={{ text: '+5 puntos', good: true }} hint="frente al mes pasado" />
          <StatCard label="Duración media" value="3 min 24 s" delta={{ text: '−16 s' }} hint="frente al mes pasado" />
          <StatCard label="Pasadas a una persona" value="96" delta={{ text: '+14', good: false }} hint="frente al mes pasado" />
        </StatCardGrid>

        <ChartCard title="Conversaciones por hora">
          <HourlyChart data={hours} />
        </ChartCard>
        {/* Dos gráficas, porque las llamadas y los euros no comparten escala. */}
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Llamadas y reservas al día">
            <BarChart
              label="Llamadas y reservas al día"
              data={days}
              index="date"
              formatIndex={formatDay}
              series={[{ key: 'calls', label: 'Llamadas' }, { key: 'bookings', label: 'Reservas' }]}
            />
          </ChartCard>
          <ChartCard title="Coste al día">
            <BarChart
              label="Coste al día"
              data={days}
              index="date"
              formatIndex={formatDay}
              formatValue={formatMoney}
              formatAxis={(value) => formatMoney(value, 'EUR', { minimumFractionDigits: 0 })}
              series={[{ key: 'cost', label: 'Coste', color: 'var(--chart-4)' }]}
            />
          </ChartCard>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Reparto por idioma">
            <DonutChart
              label="Reparto por idioma"
              data={[
                { label: 'Español', value: 820 },
                { label: 'Catalán', value: 245 },
                { label: 'Inglés', value: 137 },
                { label: 'Francés', value: 32 },
              ]}
            />
          </ChartCard>
          <ChartCard title="Temas principales">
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
          </ChartCard>
        </div>
      </Page>
    </TooltipProvider>
  );
}

export const Pagina: Story = { name: 'Página', render: () => <MetricsPage /> };
