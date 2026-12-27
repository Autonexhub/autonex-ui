import type { MouseEventHandler, ReactElement, ReactNode } from "react"

/** Props que recibe `renderLink`: aplícalas tal cual al enlace del router. */
export interface RenderLinkProps {
  href: string
  className: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLElement>
}

/**
 * Cómo se pinta un enlace. El paquete no conoce el router: por defecto es un
 * `<a href>`; la app pasa `(p) => <Link to={p.href} className={p.className} …>`.
 * Debe devolver UN elemento que reenvíe `ref` y props (como `Link` de react-router).
 */
export type RenderLink = (props: RenderLinkProps) => ReactElement

export const defaultRenderLink: RenderLink = ({ href, ...rest }) => <a href={href} {...rest} />
