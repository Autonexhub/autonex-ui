import { Fragment, useMemo, type ReactNode } from "react";
import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { marked, type Token, type Tokens } from "marked";
import { prose } from "../../lib/prose";
import { cn } from "../../lib/utils";

export interface TaskLabels {
  done: string;
  pending: string;
}

const defaultTaskLabels: TaskLabels = { done: "Hecha", pending: "Pendiente" };

/** Si una tarea está hecha: lo enseña el icono y lo dice el lector de pantalla. */
export function TaskIcon({ done, labels, className }: { done: boolean; labels: TaskLabels; className?: string }) {
  return done ? (
    <CheckCircleIcon role="img" aria-label={labels.done} weight="fill" className={cn("size-4 shrink-0 text-success", className)} />
  ) : (
    <CircleIcon role="img" aria-label={labels.pending} className={cn("size-4 shrink-0 text-muted-foreground", className)} />
  );
}

/** Solo se enlaza http(s) y mailto. */
const safeHref = (href: string): string | null => (/^(https?:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : null);

const ENTITIES = new Map(
  Object.entries({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", euro: "€", hellip: "…", ndash: "–", mdash: "—", laquo: "«", raquo: "»" }),
);

/** `marked` solo traduce las entidades de HTML con número, así que se leen todas del original. React ya escapa lo que pinta. */
const plain = (s: string) =>
  s.replace(/&(#x?[\da-f]+|\w+);/gi, (entity, code: string) => {
    if (!code.startsWith("#")) return ENTITIES.get(code) ?? entity;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
  });

function renderToken(token: Token, labels: TaskLabels): ReactNode {
  const render = (tokens: Token[] | undefined) => tokens?.map((t, i) => <Fragment key={i}>{renderToken(t, labels)}</Fragment>);
  switch (token.type) {
    case "space":
    case "def":
    // La casilla de una tarea ya la pinta su `li`, con el icono.
    case "checkbox":
      return null;
    // Sin título de verdad: sus niveles no son los de la página.
    case "heading":
      return <div className="mt-4 mb-2 font-medium">{render(token.tokens)}</div>;
    case "paragraph":
      return <p>{render(token.tokens)}</p>;
    case "list": {
      const list = token as Tokens.List;
      const items = list.items.map((item, i) => (
        <li key={i} className={cn(item.task && "relative list-none")}>
          {item.task && <TaskIcon done={!!item.checked} labels={labels} className="absolute top-1 right-full" />}
          {render(item.tokens)}
        </li>
      ));
      return list.ordered ? <ol start={Number(list.start) || 1}>{items}</ol> : <ul>{items}</ul>;
    }
    case "blockquote":
      return <blockquote>{render(token.tokens)}</blockquote>;
    case "code":
      return <pre>{token.text}</pre>;
    case "hr":
      return <hr />;
    case "table": {
      const table = token as Tokens.Table;
      return (
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>{table.header.map((cell, i) => <th key={i}>{render(cell.tokens)}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}>{render(cell.tokens)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "strong":
      return <strong>{render(token.tokens)}</strong>;
    case "em":
      return <em>{render(token.tokens)}</em>;
    case "del":
      return <del>{render(token.tokens)}</del>;
    case "codespan":
      return <code>{token.text}</code>;
    case "br":
      return <br />;
    // El único salto de línea que cabe en la celda de una tabla. El resto del HTML sale como texto.
    case "html":
      return /^<br\s*\/?>$/i.test(token.raw.trim()) ? <br /> : plain(token.raw);
    case "link": {
      const href = safeHref((token as Tokens.Link).href);
      const text = render(token.tokens);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer">{text}</a> : text;
    }
    case "text":
      return "tokens" in token && token.tokens ? render(token.tokens) : plain(token.raw);
    case "escape":
    case "image":
      return plain(token.text);
    default:
      return plain(token.raw);
  }
}

/**
 * Markdown que viene de otro servicio, como el resumen de una reunión. Se pinta con elementos de React: el HTML que
 * traiga sale como texto y solo se enlaza http(s) y mailto, así que no hay nada que limpiar.
 */
export function SafeMarkdown({ text, labels, className }: { text: string; labels?: Partial<TaskLabels>; className?: string }) {
  const tokens = useMemo(() => marked.lexer(text), [text]);
  const l = { ...defaultTaskLabels, ...labels };
  return (
    <div className={cn(prose, "wrap-break-word prose-code:bg-muted prose-pre:bg-muted", className)}>
      {tokens.map((token, i) => (
        <Fragment key={i}>{renderToken(token, l)}</Fragment>
      ))}
    </div>
  );
}
