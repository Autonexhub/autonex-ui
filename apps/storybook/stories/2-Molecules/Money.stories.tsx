import type { Meta, StoryObj } from '@storybook/react';
import { MoneyCell, Table, TableBody, TableCard, TableCell, TableHead, TableHeader, TableRow } from '@autonexhub/react';

const meta: Meta<typeof MoneyCell> = {
  title: '2-Molecules/Money',
  component: MoneyCell,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'El importe de una fila de Cobros: el total con IVA y, debajo en gris, la base. Recibe céntimos enteros y los escribe en el idioma de `setLocale`; nunca suma ni calcula el IVA. ' +
          'Con `null` (una factura antigua que no se pudo leer) sale una raya.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof MoneyCell>;

const ROWS: { name: string; total: number | null; subtotal?: number }[] = [
  { name: 'Cuota de octubre', total: 26620, subtotal: 22000 },
  { name: 'Abono', total: -1234, subtotal: -1020 },
  { name: 'Factura antigua, sin base', total: 21780 },
  { name: 'Factura que no se pudo leer', total: null },
];

export const EnUnaTabla: Story = {
  name: 'En una tabla',
  render: () => (
    <TableCard className="max-w-xl">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Factura</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.name}>
              <TableCell className="font-medium">{r.name}</TableCell>
              <TableCell>
                <MoneyCell totalCents={r.total} subtotalCents={r.subtotal} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableCard>
  ),
};
