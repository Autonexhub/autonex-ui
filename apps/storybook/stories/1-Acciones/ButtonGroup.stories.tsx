import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, ArrowLeft, Clock, DotsThree, Minus, Plus, Trash } from '@phosphor-icons/react';
import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
} from '@autonexhub/react';
import { opened } from '../open-story';

/** Botones que hacen cosas sobre lo mismo, pegados. Para elegir entre opciones, `ToggleGroup`. */
const meta: Meta<typeof ButtonGroup> = {
  title: 'Acciones/Button',
  component: ButtonGroup,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ButtonGroup>;

/** Un grupo dentro de otro deja un hueco entre los dos. Lo que no cabe va en un menú. */
export const ButtonGroupAcciones: Story = {
  name: 'ButtonGroup: acciones',
  ...opened('220px'),
  render: () => (
    <ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Volver">
          <ArrowLeft />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Resolver</Button>
        <Button variant="outline">Asignar</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Más opciones">
              <DotsThree weight="bold" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Clock /> Recordar luego
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Archive /> Archivar
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive">
                <Trash /> Eliminar
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </ButtonGroup>
  ),
};

export const ButtonGroupConCampo: Story = {
  name: 'ButtonGroup: con un campo',
  render: () => (
    <ButtonGroup className="w-80">
      <ButtonGroupText>+34</ButtonGroupText>
      <Input type="tel" placeholder="Ej.: 612 345 678" aria-label="Teléfono" />
      <Button variant="outline">Llamar</Button>
    </ButtonGroup>
  ),
};

export const ButtonGroupVertical: Story = {
  name: 'ButtonGroup: vertical',
  render: () => (
    <ButtonGroup orientation="vertical" aria-label="Zoom" className="h-fit">
      <Button variant="outline" size="icon" aria-label="Acercar">
        <Plus />
      </Button>
      <Button variant="outline" size="icon" aria-label="Alejar">
        <Minus />
      </Button>
    </ButtonGroup>
  ),
};
