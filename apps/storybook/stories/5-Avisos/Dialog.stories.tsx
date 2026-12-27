import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@autonexhub/react';
import { useUnsavedChanges } from '../unsaved-changes';

const meta: Meta<typeof Dialog> = {
  title: 'Avisos y ventanas/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '520px' },
      description: {
        component:
          'La ventana del centro, para un formulario de hasta 4 campos. Con más, o para el detalle de una fila, `Sheet`; para preguntar antes de borrar, `AlertDialog`. **¿Ventana o panel?** Está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs). `DialogClose` convierte cualquier botón en el de cerrar; con `showCloseButton={false}` en `DialogContent` se quita la equis.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Dialog>;

function AddContact() {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState('');
  const close = () => {
    setOpen(false);
    setName('');
  };
  const { tryClose, question } = useUnsavedChanges(name !== '', close);
  return (
    <>
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : tryClose())}>
        <DialogTrigger asChild>
          <Button variant="outline">Añadir un contacto</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Añadir un contacto</DialogTitle>
            <DialogDescription>Con el nombre y un teléfono o un correo basta.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="contacto-nombre">Nombre</FieldLabel>
              <Input id="contacto-nombre" placeholder="Ej.: Marta Vidal" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="contacto-telefono">Teléfono</FieldLabel>
              <Input id="contacto-telefono" type="tel" placeholder="Ej.: +34 600 555 012" />
              <FieldDescription>Si ya os ha llamado, sus conversaciones salen en su ficha.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="contacto-correo">Correo electrónico</FieldLabel>
              <Input id="contacto-correo" type="email" placeholder="Ej.: marta@correo.es" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={tryClose}>
              Cancelar
            </Button>
            <Button onClick={close}>Añadir contacto</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {question}
    </>
  );
}

/** Con el nombre escrito, la equis, Esc, Cancelar y el clic fuera preguntan antes de perderlo. */
export const Formulario: Story = { render: () => <AddContact /> };

const CHANGES = [
  ['Horario de verano', 'De 8:00 a 15:00 entre julio y septiembre'],
  ['Precio del bono de 5 horas', 'Pasa de 150 a 161,60 €'],
  ['Centro de Chamberí', 'Nueva dirección en la calle Santa Engracia'],
  ['Piscina exterior', 'Los invitados pagan entrada los fines de semana'],
  ['Cancelaciones', 'Sin coste hasta 24 horas antes'],
  ['Aparcamiento', 'Gratis la primera hora'],
  ['Clases de prueba', 'Una por persona y actividad'],
  ['Taquillas', 'Se vacían cada noche'],
  ['Fisioterapia', 'Solo en Serrano y Retiro'],
  ['Reservas por WhatsApp', 'Se confirman al momento'],
];

/**
 * Si el contenido no cabe, se desplaza solo el centro: el título y los botones siguen a la vista. Una ventana no tiene
 * línea hasta la que llegar, así que el borde se desvanece (`scroll-fade-y`).
 */
export const ContenidoLargo: Story = {
  name: 'Contenido largo',
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="outline">Ver cambios</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambios sin publicar</DialogTitle>
          <DialogDescription>Los agentes los usarán en cuanto los publiques.</DialogDescription>
        </DialogHeader>
        <div className="-mx-6 no-scrollbar max-h-[50vh] scroll-fade-y scroll-fade-6 overflow-y-auto px-6">
          <ItemGroup>
            {CHANGES.map(([title, description]) => (
              <Item key={title} role="listitem" size="xs" className="px-0">
                <ItemContent>
                  <ItemTitle>{title}</ItemTitle>
                  <ItemDescription>{description}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Publicar</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
