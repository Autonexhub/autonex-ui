import type { Meta, StoryObj } from '@storybook/react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@autonexhub/react';

const meta: Meta = {
  title: '3-Organisms/Resizable',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Paneles con anchura ajustable (react-resizable-panels v4). Usa `orientation` (no `direction`) y tamaños numéricos o en porcentaje ("30%"). `onLayoutChanged` sustituye a `onLayout`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const Box = ({ label }: { label: string }) => (
  <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">{label}</div>
);

/** Con `withHandle` se ve por dónde se arrastra. */
export const Horizontal: Story = {
  name: 'En horizontal, con asa',
  render: () => (
    <ResizablePanelGroup orientation="horizontal" className="min-h-[200px] rounded-lg border">
      <ResizablePanel defaultSize="30%" minSize="15%">
        <Box label="Lista" />
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="70%">
        <Box label="Detalle" />
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const Vertical: Story = {
  name: 'En vertical',
  render: () => (
    <ResizablePanelGroup orientation="vertical" className="min-h-[300px] rounded-lg border">
      <ResizablePanel defaultSize="40%">
        <Box label="Arriba" />
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="60%">
        <Box label="Abajo" />
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const Anidados: Story = {
  render: () => (
    <ResizablePanelGroup orientation="horizontal" className="min-h-[300px] rounded-lg border">
      <ResizablePanel defaultSize="25%">
        <Box label="Barra lateral" />
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="75%">
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize="70%">
            <Box label="Contenido" />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize="30%">
            <Box label="Panel de abajo" />
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};
