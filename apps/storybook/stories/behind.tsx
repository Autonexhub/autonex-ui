import type { ComponentProps } from 'react';
import { Page } from '@autonexhub/react';

/** La página de detrás de un panel. `AppShell` ya marca su tarjeta con `data-shell-panel-host`: aquí se hace a mano. */
export const Behind = (page: ComponentProps<typeof Page>) => (
  <div className="h-svh bg-sidebar p-2">
    <div data-shell-panel-host className="relative h-full overflow-hidden rounded-2xl bg-background shadow-sm">
      <div className="relative h-full overflow-y-auto">
        <Page {...page} />
      </div>
    </div>
  </div>
);
