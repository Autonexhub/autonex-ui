import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Kbd,
  KbdGroup,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@autonexhub/react';
import { MagnifyingGlass } from '@phosphor-icons/react';

/** Una tecla o un atajo. En un menú, `DropdownMenuShortcut`. */
const meta: Meta<typeof Kbd> = {
  title: '1-Atoms/Kbd',
  component: Kbd,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Kbd>;

export const Atajos: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Kbd>Esc</Kbd>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <KbdGroup>
        <Kbd>⇧</Kbd>
        <Kbd>⌘</Kbd>
        <Kbd>Z</Kbd>
      </KbdGroup>
    </div>
  ),
};

export const DondeSeUsa: Story = {
  name: 'En un buscador, un globo y un texto',
  render: () => (
    <div className="flex w-80 flex-col items-center gap-14">
      <InputGroup>
        <InputGroupAddon>
          <MagnifyingGlass />
        </InputGroupAddon>
        <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button variant="outline">Guardar</Button>
        </TooltipTrigger>
        <TooltipContent>
          Guardar los cambios <Kbd>⌘S</Kbd>
        </TooltipContent>
      </Tooltip>
      <p className="text-sm text-muted-foreground">
        Pulsa <Kbd>Esc</Kbd> para salir sin guardar.
      </p>
    </div>
  ),
};
