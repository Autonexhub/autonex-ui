import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AssistantChatsPanel, Button, type AssistantChatListItem } from '@autonexhub/react';
import { MOCK_CHATS } from '../assistant-mocks';

const meta: Meta<typeof AssistantChatsPanel> = {
  title: 'Mensajes y Rambo/AssistantChat',
  component: AssistantChatsPanel,
  tags: ['autodocs'],
  parameters: {
    docs: {
      story: { inline: false, height: '620px' },
      description: {
        component:
          'Los chats guardados de Rambo, en un panel a la derecha. Se pulsa una fila para abrir el chat; en sus tres puntos se cambia el nombre (en la misma fila) o se elimina. La app trae la lista ya filtrada con `query`. Sobre `Sheet`, `Item`, `InputGroup` y `DropdownMenu`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof AssistantChatsPanel>;

function Demo({ initial = [], loading, error }: { initial?: AssistantChatListItem[]; loading?: boolean; error?: boolean }) {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [chats, setChats] = useState(initial);
  const [active, setActive] = useState<string | number | null>('chat_1');
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Abrir los chats</Button>
      <AssistantChatsPanel
        open={open}
        onOpenChange={setOpen}
        chats={chats.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()))}
        loading={loading}
        error={error}
        onRetry={() => {}}
        query={query}
        onQueryChange={setQuery}
        onRename={(id, title) => setChats((all) => all.map((c) => (c.id === id ? { ...c, title } : c)))}
        onDelete={(id) => setChats((all) => all.filter((c) => c.id !== id))}
        activeChatId={active}
        onSelect={setActive}
        onNewChat={() => setActive(null)}
      />
    </>
  );
}

export const AssistantChatsPanelConChats: Story = { name: 'AssistantChatsPanel: con chats', render: () => <Demo initial={MOCK_CHATS} /> };
export const AssistantChatsPanelCargando: Story = { name: 'AssistantChatsPanel: cargando', render: () => <Demo loading /> };
export const AssistantChatsPanelSiFalla: Story = { name: 'AssistantChatsPanel: si falla', render: () => <Demo error /> };
