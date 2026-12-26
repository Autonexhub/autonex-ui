import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@autonexhub/react';

const meta: Meta<typeof Menubar> = {
  title: '2-Molecules/Menubar',
  component: Menubar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '320px' },
      description: { component: 'La barra de menús de un programa de escritorio, con las mismas piezas que `DropdownMenu`.' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Menubar>;

export const Barra: Story = {
  render: function Render() {
    const [sidebar, setSidebar] = useState(true);
    const [theme, setTheme] = useState('sistema');
    return (
      <Menubar defaultValue="archivo" className="w-fit">
        <MenubarMenu value="archivo">
          <MenubarTrigger>Archivo</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>
                Nuevo agente <MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>Abrir reciente</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarGroup>
                    <MenubarItem>Recepción de Serrano</MenubarItem>
                    <MenubarItem>Recepción de Retiro</MenubarItem>
                  </MenubarGroup>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarItem>
                Guardar <MenubarShortcut>⌘S</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>Publicar</MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="ver">
          <MenubarTrigger>Ver</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarCheckboxItem checked={sidebar} onCheckedChange={setSidebar}>
                Barra lateral
              </MenubarCheckboxItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarRadioGroup value={theme} onValueChange={setTheme}>
              <MenubarRadioItem value="claro">Claro</MenubarRadioItem>
              <MenubarRadioItem value="oscuro">Oscuro</MenubarRadioItem>
              <MenubarRadioItem value="sistema">Como el sistema</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  },
};
