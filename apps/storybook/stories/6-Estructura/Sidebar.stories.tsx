import type { Meta, StoryObj } from '@storybook/react-vite';
import { BookIcon, CaretRightIcon, ChartLineIcon, ChatCircleIcon, DotsThreeIcon, GearIcon, HouseIcon, PlusIcon, UsersIcon } from '@phosphor-icons/react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  TooltipProvider,
} from '@autonexhub/react';

const meta: Meta<typeof Sidebar> = {
  title: 'Estructura/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '560px' },
      description: {
        component: `
La barra lateral de shadcn, tal cual. En la app no se monta a mano: \`AppSidebar\` ya la lleva dentro. Sus
piezas sí se usan para las páginas de la segunda barra.

- \`variant\`: \`sidebar\` (pegada al borde), \`floating\` (una tarjeta) o \`inset\` (la página es la tarjeta).
- \`collapsible\`: plegada se esconde (\`offcanvas\`), se queda en iconos (\`icon\`) o no se pliega (\`none\`).
- Se pliega con \`SidebarTrigger\`, desde el borde (\`SidebarRail\`) o con Ctrl+B (⌘B en Mac).
- En el móvil es un panel que se abre por encima.
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

function Ejemplo({ open = true }: { open?: boolean }) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={open}>
        <Sidebar collapsible="icon">
          <SidebarHeader className="group-data-[collapsible=icon]:hidden">
            <SidebarInput placeholder="Buscar…" aria-label="Buscar" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Trabajo</SidebarGroupLabel>
              <SidebarGroupAction aria-label="Añadir un módulo">
                <PlusIcon />
              </SidebarGroupAction>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inicio">
                    <HouseIcon />
                    <span>Inicio</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <Collapsible asChild defaultOpen>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Conversaciones" isActive>
                      <ChatCircleIcon />
                      <span>Conversaciones</span>
                    </SidebarMenuButton>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction aria-label="Mostrar u ocultar los canales" className="transition-transform duration-200 data-[state=open]:rotate-90">
                        <CaretRightIcon />
                      </SidebarMenuAction>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {['Teléfono', 'WhatsApp'].map((canal) => (
                          <SidebarMenuSubItem key={canal}>
                            <SidebarMenuSubButton href="#">
                              <span>{canal}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Contactos">
                    <UsersIcon />
                    <span>Contactos</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge className="right-2">24</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Métricas">
                    <ChartLineIcon />
                    <span>Métricas</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction aria-label="Más opciones de Métricas" showOnHover>
                    <DotsThreeIcon weight="bold" />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Cargando</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Ayuda">
                  <BookIcon />
                  <span>Ayuda</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Configuración">
                  <GearIcon />
                  <span>Configuración</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center border-b px-4">
            <SidebarTrigger className="-ml-1" />
          </header>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export const Abierta: Story = {
  render: () => <Ejemplo />,
};

export const EnIconos: Story = {
  name: 'Plegada en iconos',
  render: () => <Ejemplo open={false} />,
};
