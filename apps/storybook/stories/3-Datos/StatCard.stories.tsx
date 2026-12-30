import type { Meta, StoryObj } from '@storybook/react-vite';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { Sparkline, StatCard, StatCardGrid, TooltipProvider } from '@autonexhub/react';

const meta: Meta<typeof StatCard> = {
  title: 'Datos/Card',
  component: StatCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La cifra del sistema, igual en todas las páginas: el nombre, el número grande y, debajo, lo que haga falta en palabras. ' +
          'La variación lleva su signo y solo tiene color si es buena o mala noticia. Una estimación lo dice con la palabra «estimado» y el motivo se lee debajo, no en un tooltip. ' +
          'Dentro de `StatCardGrid` se reparten solas según cuántas sean y el sitio que haya: hasta cinco van en una fila.',
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof StatCard>;

export const StatCardEnFila: Story = {
  name: 'StatCard: cinco cifras en fila',
  render: () => (
    <StatCardGrid>
      <StatCard label="Caja hoy" value="82.400 €" delta={{ text: '+8.200 €', good: true }} hint="en 30 días" href="#tesoreria" />
      <StatCard
        label="Ingreso mensual recurrente"
        value="27.000 €"
        delta={{ text: '+5,1 %', good: true }}
        hint="este mes, objetivo 5 %"
      >
        324.000 € al año
      </StatCard>
      <StatCard label="Resultado de octubre" value="+2.446 €" estimated hint="Faltan compras por apuntar en Holded" />
      <StatCard label="Vencido" value="1.240 €" negative hint="3 facturas, la más antigua hace 18 días" />
      <StatCard
        label="Meses de caja"
        value="—"
        hint="Tres meses seguidos en positivo"
        info="Cuántos meses duraría la caja si se siguiera gastando más de lo que entra."
      />
    </StatCardGrid>
  ),
};

export const StatCardConIconoYGrafica: Story = {
  name: 'StatCard: con icono y minigráfica',
  render: () => (
    <div className="max-w-64">
      <StatCard label="Llamadas resueltas" value="71,4 %" icon={<CheckCircleIcon />} delta={{ text: '−3,6 puntos', good: false }} hint="esta semana">
        <Sparkline values={[62, 64, 61, 70, 72, 68, 75, 71]} width={160} height={32} fill ariaLabel="Llamadas resueltas, últimos 8 días" />
      </StatCard>
    </div>
  ),
};
