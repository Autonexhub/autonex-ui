import type { Meta, StoryObj } from '@storybook/react-vite';
import { InvoiceBreakdown } from '@autonexhub/react';

const meta: Meta<typeof InvoiceBreakdown> = {
  title: 'Pantallas de Marta/Finance',
  component: InvoiceBreakdown,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Una factura explicada: cada línea con su concepto, el porqué debajo y su importe; al pie, la base, el IVA y el total. ' +
          'Es la misma en el panel del equipo, en el próximo cargo del cliente y en un cobro suelto. Los importes llegan en céntimos y no suma ni calcula el IVA.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof InvoiceBreakdown>;

export const InvoiceBreakdownMensual: Story = {
  name: 'InvoiceBreakdown',
  args: {
    lines: [
      { id: 1, description: 'Cuota del Plan Operativo', explanation: 'Del 18 de octubre al 17 de noviembre', amount_cents: 18000 },
      { id: 2, description: '200 minutos extra a 0,20 €', explanation: 'Usó 1.200 de 1.000 minutos', amount_cents: 4000 },
      { id: 3, description: 'Soporte prioritario', explanation: null, amount_cents: 3000 },
      { id: 4, description: 'Descuento acordado', explanation: 'Por la incidencia del 3 de octubre', amount_cents: -1234 },
    ],
    subtotalCents: 23766,
    taxCents: 4991,
    totalCents: 28757,
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
};
