import type { Meta, StoryObj } from '@storybook/react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@autonexhub/react';

const meta: Meta<typeof NavigationMenu> = {
  title: '2-Molecules/NavigationMenu',
  component: NavigationMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '320px' },
      description: { component: 'La navegación de arriba de una web pública. En la aplicación se navega con la barra lateral (`AppShell`).' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof NavigationMenu>;

const PRODUCTS = [
  ['Agentes de voz', 'Atienden las llamadas a cualquier hora.'],
  ['Agentes de texto', 'Responden por WhatsApp, Instagram y la web.'],
  ['Base de conocimientos', 'Lo que tus agentes saben de tu negocio.'],
];

export const ConDesplegable: Story = {
  name: 'Con desplegable',
  render: () => (
    <NavigationMenu defaultValue="productos">
      <NavigationMenuList>
        <NavigationMenuItem value="productos">
          <NavigationMenuTrigger>Productos</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-72">
              {PRODUCTS.map(([title, description]) => (
                <li key={title}>
                  <NavigationMenuLink asChild>
                    <a href="#">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">{title}</div>
                        <div className="text-muted-foreground">{description}</div>
                      </div>
                    </a>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
            <a href="#">Precios</a>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};
