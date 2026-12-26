import { Fragment, useMemo, type ReactNode } from "react";
import { marked, type Token, type Tokens } from "marked";
import { prose } from "../../lib/prose";
import { cn } from "../../lib/utils";

/** Solo se enlaza http(s) y mailto. */
const safeHref = (href: string): string | null => (/^(https?:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : null);

/** `marked` deja escapados los signos de HTML; React ya los escapa al pintar. */
const plain = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

const renderTokens = (tokens: Token[] | undefined): ReactNode => tokens?.map((token, i) => <Fragment key={i}>{renderToken(token)}</Fragment>);

function renderToken(token: Token): ReactNode {
  switch (token.type) {
    case "space":
    case "def":
      return null;
    // Sin título de verdad: sus niveles no son los de la página.
    case "heading":
      return <div className="mt-4 mb-2 font-medium">{renderTokens(token.tokens)}</div>;
    case "paragraph":
      return <p>{renderTokens(token.tokens)}</p>;
    case "list": {
      const list = token as Tokens.List;
      const items = list.items.map((item, i) => <li key={i}>{renderTokens(item.tokens)}</li>);
      return list.ordered ? <ol start={Number(list.start) || 1}>{items}</ol> : <ul>{items}</ul>;
    }
    case "blockquote":
      return <blockquote>{renderTokens(token.tokens)}</blockquote>;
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
              <tr>{table.header.map((cell, i) => <th key={i}>{renderTokens(cell.tokens)}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}>{renderTokens(cell.tokens)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "strong":
      return <strong>{renderTokens(token.tokens)}</strong>;
    case "em":
      return <em>{renderTokens(token.tokens)}</em>;
    case "del":
      return <del>{renderTokens(token.tokens)}</del>;
    case "codespan":
      return <code>{plain(token.text)}</code>;
    case "br":
      return <br />;
    case "link": {
      const href = safeHref((token as Tokens.Link).href);
      const text = renderTokens(token.tokens);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer">{text}</a> : text;
    }
    case "image":
      return plain((token as Tokens.Image).text);
    case "text":
      return "tokens" in token && token.tokens ? renderTokens(token.tokens) : plain((token as Tokens.Text).text);
    default:
      return plain(token.raw);
  }
}

/**
 * Markdown que viene de otro servicio, como el resumen de una reunión. Se pinta con elementos de React: el HTML que
 * traiga sale como texto y solo se enlaza http(s) y mailto, así que no hay nada que limpiar.
 */
export function SafeMarkdown({ text, className }: { text: string; className?: string }) {
  const tokens = useMemo(() => marked.lexer(text), [text]);
  return <div className={cn(prose, "wrap-break-word prose-code:bg-muted prose-pre:bg-muted", className)}>{renderTokens(tokens)}</div>;
}
