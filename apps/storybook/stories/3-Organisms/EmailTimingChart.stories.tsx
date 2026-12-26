import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { EmailTimingChart, formatDay, type EmailTimingPeriod } from '@autonexhub/react';

const points = {
  '24h': Array.from({ length: 24 }, (_, i) => ({
    time: `${String(i).padStart(2, '0')}:00`,
    sent: Math.round(12 * Math.exp(-(((i - 11) / 4) ** 2))),
    failed: i === 9 || i === 15 ? 2 : 0,
  })),
  '30d': Array.from({ length: 30 }, (_, i) => ({
    time: formatDay(`2026-11-${String(i + 1).padStart(2, '0')}`),
    sent: 20 + ((i * 7) % 25),
    failed: 0,
  })),
};

const meta: Meta<typeof EmailTimingChart> = {
  title: '3-Organisms/Charts/EmailTimingChart',
  component: EmailTimingChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Los correos enviados en las últimas 24 horas o 30 días. Los fallidos solo salen si los hay. La página carga los puntos del periodo elegido.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof EmailTimingChart>;

export const Correos: Story = {
  render: () => {
    const [period, setPeriod] = useState<EmailTimingPeriod>('24h');
    return <EmailTimingChart className="max-w-2xl" period={period} onPeriodChange={setPeriod} data={points[period]} />;
  },
};
