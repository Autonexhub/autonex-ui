import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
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

function RejectHolidays() {
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Rechazar</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Rechazar las vacaciones de Nora?</AlertDialogTitle>
          <AlertDialogDescription>Del 3 al 14 de agosto. Podrá pedir otros días.</AlertDialogDescription>
        </AlertDialogHeader>
        <Field data-invalid={missing || undefined}>
          <FieldLabel htmlFor="rechazo-motivo">Motivo</FieldLabel>
          <Textarea
            ref={field}
            id="rechazo-motivo"
            autoFocus
            placeholder="Ej.: esa semana ya faltan dos personas."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setMissing(false);
            }}
            aria-invalid={missing || undefined}
            aria-describedby={missing ? 'rechazo-motivo-error' : 'rechazo-motivo-ayuda'}
          />
          {missing ? (
            <FieldError id="rechazo-motivo-error">Escribe el motivo: Nora lo recibe con el aviso.</FieldError>
          ) : (
            <FieldDescription id="rechazo-motivo-ayuda">Nora lo recibe con el aviso.</FieldDescription>
          )}
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={(e) => {
              if (reason.trim()) return;
              // Sin motivo no se cierra.
              e.preventDefault();
              setMissing(true);
              field.current?.focus();
            }}
          >
            Rechazar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Lo único que se pide en una pregunta: por qué. Se empieza ya en el campo y, sin motivo, no se cierra. */
export const AlertDialogMotivo: Story = {
  name: 'AlertDialog: pedir el motivo',
  parameters: { docs: { story: { height: '440px' } } },
  render: () => <RejectHolidays />,
};
