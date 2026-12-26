import type { Meta, StoryObj } from '@storybook/react';
import { ColumnManager, useColumnManager, type ColumnDefinition } from '@autonexhub/react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@autonexhub/react';
import { Badge } from '@autonexhub/react';

const meta: Meta = {
  title: '3-Organisms/ColumnManager',
  tags: ['autodocs'],
  parameters: {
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
  { id: 'nombre', label: 'Nombre', width: '200px', required: true },
  { id: 'email', label: 'Email', width: '200px' },
  { id: 'telefono', label: 'Teléfono', width: '150px' },
  { id: 'empresa', label: 'Empresa', width: '150px' },
  { id: 'estado', label: 'Estado', width: '100px' },
  { id: 'creado', label: 'Fecha creación', width: '120px' },
];

const sampleData = [
  { id: 1, nombre: 'María López', email: 'maria@ejemplo.com', telefono: '+34 612 345 678', empresa: 'Acme Corp', estado: 'Activo', creado: '15/08/2026' },
  { id: 2, nombre: 'Carlos Ruiz', email: 'carlos@ejemplo.com', telefono: '+34 623 456 789', empresa: 'Tech Inc', estado: 'Inactivo', creado: '10/08/2026' },
  { id: 3, nombre: 'Ana Martínez', email: 'ana@ejemplo.com', telefono: '+34 634 567 890', empresa: 'Global SA', estado: 'Activo', creado: '05/08/2026' },
];

function ColumnManagerExample() {
  const {
    visibleColumns,
    columnOrder,
    handleVisibilityChange,
    handleOrderChange,
    getVisibleOrderedColumns,
  } = useColumnManager('storybook-column-manager', sampleColumns);

  const visibleCols = getVisibleOrderedColumns();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ColumnManager
          columns={sampleColumns}
          visibleColumns={visibleColumns}
          columnOrder={columnOrder}
          onVisibilityChange={handleVisibilityChange}
          onOrderChange={handleOrderChange}
        />
      </div>

      <Table>
          <TableHeader>
            <TableRow>
              {visibleCols.map((col) => (
                <TableHead key={col.id} style={{ width: col.width }}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleData.map((row) => (
              <TableRow key={row.id}>
                {visibleCols.map((col) => (
                  <TableCell key={col.id}>
                    {col.id === 'nombre' && <span className="font-medium text-foreground">{row.nombre}</span>}
                    {col.id === 'email' && <span className="text-muted-foreground">{row.email}</span>}
                    {col.id === 'telefono' && <span className="text-foreground tabular-nums">{row.telefono}</span>}
                    {col.id === 'empresa' && <span className="text-muted-foreground">{row.empresa}</span>}
                    {col.id === 'estado' && (
                      <Badge variant={row.estado === 'Activo' ? 'success' : 'secondary'}>
                        {row.estado}
                      </Badge>
                    )}
                    {col.id === 'creado' && <span className="text-muted-foreground">{row.creado}</span>}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </div>
  );
}

export const Default: Story = {
  name: 'Por defecto',
  render: () => <ColumnManagerExample />,
};
