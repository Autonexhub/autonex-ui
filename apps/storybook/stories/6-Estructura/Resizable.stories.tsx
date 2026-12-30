import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@autonexhub/react';

/** Paneles que se ensanchan y se estrechan arrastrando la línea que los separa, o con las flechas del teclado. */
const meta: Meta<typeof ResizablePanelGroup> = {
  title: 'Estructura/Resizable',
  component: ResizablePanelGroup,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof ResizablePanelGroup>;

const Panel = ({ children }: { children: string }) => (
  <div className="flex h-full items-center justify-center p-6 text-sm font-medium">{children}</div>
);

/** Con `withHandle` se ve por dónde se arrastra. Los tamaños van en porcentaje: `defaultSize="30%"`. */
export const EnLosDosSentidos: Story = {
  name: 'En los dos sentidos',
  render: () => (
    <ResizablePanelGroup orientation="horizontal" className="min-h-72 max-w-2xl rounded-2xl border">
      <ResizablePanel defaultSize="30%" minSize="20%">
        <Panel>Lista</Panel>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="70%">
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize="65%">
            <Panel>Conversación</Panel>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize="35%">
            <Panel>Notas</Panel>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};
