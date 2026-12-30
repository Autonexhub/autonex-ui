import type { Decorator } from '@storybook/react-vite';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@autonexhub/react';

/** Las gráficas no llevan título: lo pone la tarjeta donde van. Con `layout: 'padded'`, para que se estreche con la pantalla. */
export const inCard =
  (title: string, { description, width = 'max-w-2xl' }: { description?: string; width?: string } = {}): Decorator =>
  (Story) => (
    <Card className={width}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <Story />
      </CardContent>
    </Card>
  );
