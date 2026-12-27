# Autonex UI

Los componentes de las aplicaciones de Autonex. Qué es, cómo se trabaja y cómo se publica: [README.md](README.md). Con qué pieza se hace cada cosa: [Reglas.mdx](apps/storybook/stories/0-Normas/Reglas.mdx).

## Antes de tocar un componente

1. Búscalo en shadcn/ui, con la skill `shadcn` o con su MCP. Si está, se usa el original tal cual.
2. Si no está, mira si alguna de nuestras piezas ya lo hace (`packages/react/src/index.ts`). Una pieza para cada cosa.
3. Si no la hay, se monta con los originales. En `components/ui` no entra nada nuestro.

Un cambio en un original lleva un comentario `Autonex:` que dice por qué, y luego `pnpm --filter @autonexhub/react shadcn:check`, que lo apunta en `SHADCN.md`.

## Al escribir

- Desde fuera, `className` solo coloca: ni color, ni esquinas, ni alto, ni letra. Ningún componente trae margen propio.
- Una etiqueta dice en qué punto está algo; el motivo va al lado, en gris. Nunca un estado por motivo.
- Textos en español, que se cambian con `labels`. Cifras y fechas, con `lib/format.ts`.
- En Storybook, cada estado sale una sola vez, y lo que se parece comparte página: el mismo `title` en su fichero, y el nombre de la pieza delante en el de cada ejemplo. Las ventanas y los menús salen abiertos (`stories/open-story.tsx`).
- `src/norma.test.ts` vigila la letra, el contraste y los signos que no usamos.

## Antes de darlo por hecho

- `pnpm typecheck`, `pnpm test`, y verlo en Storybook en claro, en oscuro y con ancho de móvil.
- No se fusiona en `main` sin permiso: publica los paquetes y Storybook.
