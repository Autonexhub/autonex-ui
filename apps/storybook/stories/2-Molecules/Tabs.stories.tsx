import type { Meta, StoryObj } from '@storybook/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@autonexhub/react';

/** Cambiar lo que se ve debajo sin salir de la página. Para elegir un valor en un formulario, `ToggleGroup`. */
const meta: Meta<typeof Tabs> = {
  title: '2-Molecules/Tabs',
  component: Tabs,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Tabs>;

/** Dentro de una tarjeta, una ventana o un panel. */
export const EnUnPanel: Story = {
  name: 'En un panel',
  render: () => (
    <Tabs defaultValue="resumen" className="w-96">
      <TabsList>
        <TabsTrigger value="resumen">Resumen</TabsTrigger>
        <TabsTrigger value="mensajes">Mensajes</TabsTrigger>
        <TabsTrigger value="audio" disabled>
          Audio
        </TabsTrigger>
      </TabsList>
      <TabsContent value="resumen">Quiere cambiar la cita del jueves al viernes por la tarde.</TabsContent>
      <TabsContent value="mensajes">Doce mensajes en tres minutos.</TabsContent>
    </Tabs>
  ),
};

/**
 * Las secciones de una página, con `variant="line"`. Si no caben, se desplazan dentro de su hueco. Los canales van
 * siempre en este orden.
 */
export const EnUnaPagina: Story = {
  name: 'En una página',
  render: () => (
    <Tabs defaultValue="voice" className="w-80">
      <div className="scroll-fade-x scrollbar-none overflow-x-auto">
        <TabsList variant="line">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="voice">Teléfono</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          <TabsTrigger value="web">Web</TabsTrigger>
          <TabsTrigger value="instagram">Instagram</TabsTrigger>
        </TabsList>
      </div>
    </Tabs>
  ),
};
