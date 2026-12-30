import type { Meta, StoryObj } from '@storybook/react-vite';
import { QuotaCard, SidebarProvider, type QuotaView } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof QuotaCard> = {
  title: 'Estructura/Sidebar',
  component: QuotaCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Los minutos que quedan del plan, al pie de `AppSidebar`. Al pulsar, lo consumido este mes. El anillo pasa a ámbar desde el 80 % y a rojo al pasarse.',
      },
    },
  },
  decorators: [
    (Story) => (
      <SidebarProvider className="min-h-0 w-60">
        <Story />
      </SidebarProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof QuotaCard>;

const HOY = new Date(2026, 8, 2);
const plan: QuotaView = { pack_minutes: 1500, minutes_used: 620, extra_minutes: 0, pack_name: 'Pack Pro', period_start: '2026-08-15' };

export const QuotaCardConMinutos: Story = {
  name: 'QuotaCard: quedan minutos',
  args: { view: plan, today: HOY },
};

export const QuotaCardCasiAgotados: Story = {
  name: 'QuotaCard: quedan pocos',
  args: { view: { ...plan, minutes_used: 1290 }, today: HOY },
};

export const QuotaCardSobreElPlan: Story = {
  name: 'QuotaCard: por encima del plan',
  args: { view: { ...plan, minutes_used: 1640, extra_minutes: 140 }, today: HOY },
};

export const QuotaCardVariasOrganizaciones: Story = {
  name: 'QuotaCard: para el equipo, todas las organizaciones',
  ...opened('420px'),
  args: {
    view: {
      pack_minutes: 6200,
      minutes_used: 2480,
      extra_minutes: 0,
      pack_name: null,
      per_org: [
        { id: 1, name: 'Gimnasio Norte', minutes_used: 620, pack_minutes: 1500, pack_name: 'Pack Pro' },
        { id: 2, name: 'Club Deportivo Sur', minutes_used: 1060, pack_minutes: 1000, pack_name: 'Pack Pro' },
        { id: 3, name: 'Clínica Centro', minutes_used: 410, pack_minutes: 1200, pack_name: 'Pack Base' },
        { id: 4, name: 'Piscinas Levante', minutes_used: 390, pack_minutes: 2500, pack_name: 'Pack Plus' },
      ],
    },
    today: HOY,
  },
};
