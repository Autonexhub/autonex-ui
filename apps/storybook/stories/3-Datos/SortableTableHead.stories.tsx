import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  SortableTableHead,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHeader,
  TableRow,
  sortRows,
  useSort,
} from '@autonexhub/react';

const meta: Meta<typeof SortableTableHead> = {
  title: 'Datos/Table',
  component: SortableTableHead,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cabecera que ordena la tabla: el `Button` fantasma con flecha del ejemplo de tablas de shadcn/ui. Al pulsar pasa de menor a mayor, a mayor a menor y a como venía. ' +
          '`useSort` guarda el orden y `sortRows` lo aplica: sin distinguir tildes ni mayúsculas, con los números como números y los huecos siempre al final. En un listado normal, `ResponsiveList` ya lo trae.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SortableTableHead>;

const PEOPLE = [
  { name: 'Laura Vidal', deals: 4, city: 'Ávila' },
  { name: 'Marc Soler', deals: 2, city: 'Barcelona' },
  { name: 'Anna Puig', deals: 17, city: null },
];

export const SortableTableHeadEnUnaTabla: Story = {
  name: 'SortableTableHead',
  render: function Render() {
    const { sort, onToggle } = useSort({ key: 'name', dir: 'asc' });
    const rows = sortRows(PEOPLE, sort, { name: (p) => p.name, deals: (p) => p.deals, city: (p) => p.city });
    return (
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <SortableTableHead k="name" sort={sort} onToggle={onToggle}>Nombre</SortableTableHead>
              <SortableTableHead k="city" sort={sort} onToggle={onToggle}>Ciudad</SortableTableHead>
              <SortableTableHead k="deals" sort={sort} onToggle={onToggle} className="text-right">Negocios</SortableTableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.name}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.city ?? <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell className="text-right tabular-nums">{p.deals}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    );
  },
};
