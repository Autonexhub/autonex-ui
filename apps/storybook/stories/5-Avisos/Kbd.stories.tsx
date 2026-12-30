import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd, KbdGroup } from '@autonexhub/react';

/** Una tecla o un atajo. En un menú, `DropdownMenuShortcut`. */
const meta: Meta<typeof Kbd> = {
  title: 'Avisos y ventanas/Tooltip',
  component: Kbd,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Kbd>;

export const KbdAtajos: Story = {
  name: 'Kbd',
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
