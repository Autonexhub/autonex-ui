import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListPagination } from '@autonexhub/react';

/** El pie de una lista larga, con `Pagination` ya montada: por qué filas va y el paso a las demás. Con una sola página no sale. */
const meta: Meta<typeof ListPagination> = {
  title: 'Datos/Table',
  component: ListPagination,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof ListPagination>;

export const ListPaginationMedio: Story = {
  name: 'ListPagination: por la mitad',
  args: { page: 5, pageSize: 25, total: 1240 },
  render: function Medio(args) {
    const [page, setPage] = useState(args.page);
    return <ListPagination {...args} page={page} onChange={setPage} />;
  },
};
