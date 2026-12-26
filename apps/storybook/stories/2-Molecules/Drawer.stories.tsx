import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from '@autonexhub/react';

const meta: Meta<typeof Drawer> = {
  title: '2-Molecules/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '520px' },
      description: {
        component: 'El `Dialog` del móvil: sube desde abajo y se cierra arrastrándolo. Con `direction` sale por otro lado.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const Formulario: Story = {
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger asChild>
        <Button variant="outline">Editar contacto</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Editar contacto</DrawerTitle>
            <DrawerDescription>El cambio se ve en todas sus conversaciones.</DrawerDescription>
          </DrawerHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="drawer-nombre">Nombre</FieldLabel>
              <Input id="drawer-nombre" defaultValue="Lucía Martín" />
            </Field>
            <Field>
              <FieldLabel htmlFor="drawer-correo">Correo electrónico</FieldLabel>
              <Input id="drawer-correo" type="email" defaultValue="lucia@clinica-ejemplo.es" />
            </Field>
          </FieldGroup>
          <DrawerFooter>
            <Button>Guardar</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  ),
};
