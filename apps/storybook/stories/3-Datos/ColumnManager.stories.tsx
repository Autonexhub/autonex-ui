import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ColumnManager,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useColumnManager,
  type ColumnDefinition,
} from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta = {
  title: 'Datos/Table',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Qué columnas enseña una tabla y en qué orden: se marcan con casillas y se arrastran por el asa. Las que llevan \`required\`
no se pueden quitar. \`useColumnManager\` guarda lo elegido en el navegador, con la clave que se le pase.

\`\`\`tsx
const { visibleColumns, columnOrder, handleVisibilityChange, handleOrderChange, getVisibleOrderedColumns } =
  useColumnManager('mi-tabla', columns);

<ColumnManager
  columns={columns}
  visibleColumns={visibleColumns}
  columnOrder={columnOrder}
  onVisibilityChange={handleVisibilityChange}
  onOrderChange={handleOrderChange}
/>
\`\`\`
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const sampleColumns: ColumnDefinition[] = [
  { id: 'nombre', label: 'Nombre', required: true },
  { id: 'correo', label: 'Correo electrónico' },
  { id: 'telefono', label: 'Teléfono' },
  { id: 'empresa', label: 'Empresa' },
];

const sampleData = [
  { nombre: 'María López', correo: 'maria@ejemplo.com', telefono: '+34 612 345 678', empresa: 'Club Norte' },
  { nombre: 'Carlos Ruiz', correo: 'carlos@ejemplo.com', telefono: '+34 623 456 789', empresa: 'Gimnasio Sur' },
  { nombre: 'Ana Martínez', correo: 'ana@ejemplo.com', telefono: '+34 634 567 890', empresa: 'Piscinas Levante' },
];

function ColumnManagerExample() {
  const { visibleColumns, columnOrder, handleVisibilityChange, handleOrderChange, getVisibleOrderedColumns } = useColumnManager(
    'storybook-column-manager',
    sampleColumns,
  );
  const columns = getVisibleOrderedColumns();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <ColumnManager
          columns={sampleColumns}
          visibleColumns={visibleColumns}
          columnOrder={columnOrder}
          onVisibilityChange={handleVisibilityChange}
          onOrderChange={handleOrderChange}
        />
      </div>
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.id}>{c.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleData.map((row) => (
              <TableRow key={row.nombre}>
                {columns.map((c) => (
                  <TableCell key={c.id}>{row[c.id as keyof typeof row]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
    </div>
  );
}

export const ColumnManagerDefault: Story = {
  ...opened('360px'),
  name: 'ColumnManager',
  render: () => <ColumnManagerExample />,
};
