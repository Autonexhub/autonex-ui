import type { Meta, StoryObj } from '@storybook/react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '@autonexhub/react';
import { Pause } from '@phosphor-icons/react';

const meta: Meta<typeof AlertDialog> = {
  title: 'Avisos y ventanas/Dialog',
  component: AlertDialog,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '360px' },
      description: {
        component:
          'La pregunta antes de hacer algo que no se deshace o que afecta a otros. No se cierra pulsando fuera: hay que responder. El título nombra lo que se va a hacer, el texto dice qué pasa después y el botón repite el verbo. Cuándo toca cada uno está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AlertDialog>;

export const AlertDialogEliminar: Story = {
  name: 'AlertDialog: eliminar',
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Eliminar</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar el contacto?</AlertDialogTitle>
          <AlertDialogDescription>No se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Eliminar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

/** Si no se pierde nada, el botón es el normal. El icono (`AlertDialogMedia`) es opcional. */
export const AlertDialogConfirmar: Story = {
  name: 'AlertDialog: confirmar',
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Pausar</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Pause />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Pausar el agente de voz?</AlertDialogTitle>
          <AlertDialogDescription>Las llamadas pasarán a recepción hasta que lo reactives.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction>Pausar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};
