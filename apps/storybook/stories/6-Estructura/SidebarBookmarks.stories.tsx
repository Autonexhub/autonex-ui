import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AddressBookIcon, BooksIcon, TrayIcon } from '@phosphor-icons/react';
import { SidebarBookmarksItem, SidebarProvider } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof SidebarBookmarksItem> = {
  title: 'Estructura/Sidebar',
  component: SidebarBookmarksItem,
  tags: ['autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component: `
Los atajos del usuario, en la primera fila de \`AppSidebar\`: abre a la derecha las páginas que ha marcado con la
chincheta, sean de la sección que sean. Al pasar por una se puede quitar; «Ordenar» abre una ventana para cambiarlas de sitio,
arrastrando o con el teclado. Sin marcadores la fila no sale.

Se abre al pulsarla. Si lo último que se pulsó fue la propia barra, basta con pasar el ratón.

Dónde se guardan es cosa de la app: recibe \`onRemove(id)\` y \`onReorder(ids)\`.
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <SidebarProvider className="min-h-0 w-64">
        <Story />
      </SidebarProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SidebarBookmarksItem>;

const MARCADORES = [
  { id: 'contactos', href: '#', label: 'Contactos', icon: AddressBookIcon },
  { id: 'pendientes', href: '#', label: 'Casos pendientes', icon: TrayIcon, active: true },
  { id: 'conocimientos', href: '#', label: 'Base de conocimientos', icon: BooksIcon },
];

export const SidebarBookmarksAbiertos: Story = {
  name: 'SidebarBookmarks',
  ...opened('260px'),
  render: () => {
    const [bookmarks, setBookmarks] = useState(MARCADORES);
    return (
      <div className="w-full">
        <SidebarBookmarksItem
          bookmarks={bookmarks}
          onRemove={(id) => setBookmarks((all) => all.filter((b) => b.id !== id))}
          onReorder={(ids) => setBookmarks((all) => ids.flatMap((id) => all.filter((b) => b.id === id)))}
        />
      </div>
    );
  },
};
