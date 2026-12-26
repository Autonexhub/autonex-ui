import * as React from 'react';
import { marked, type Token, type Tokens } from 'marked';
import { cn } from '../../lib/utils';

/**
 * Markdown que viene de otro servicio (resúmenes de Fathom…), pintado como elementos de React: el HTML que traiga se
 * muestra como texto y solo se enlazan http(s) y mailto, así que no hace falta sanear nada.
 */
const safeHref = (href: string): string | null => (/^(https?:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : null);

/** El lexer deja las entidades HTML escapadas en los textos; React ya escapa al pintar. */
const plain = (s: string) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function renderTokens(tokens: Token[] | undefined): React.ReactNode {
  return tokens?.map((tk, i) => <React.Fragment key={i}>{renderToken(tk)}</React.Fragment>);
}

function renderToken(tk: Token): React.ReactNode {
  switch (tk.type) {
    case 'space': case 'def': return null;
    case 'heading': return <p className="font-medium text-foreground">{renderTokens(tk.tokens)}</p>;
    case 'paragraph': return <p>{renderTokens(tk.tokens)}</p>;
    case 'list': {
      const l = tk as Tokens.List;
      const items = l.items.map((it, i) => <li key={i} className="space-y-1">{renderTokens(it.tokens)}</li>);
      return l.ordered
        ? <ol className="list-decimal space-y-1 pl-5" start={Number(l.start) || 1}>{items}</ol>
        : <ul className="list-disc space-y-1 pl-5">{items}</ul>;
    }
    case 'blockquote': return <blockquote className="space-y-2 border-l-2 pl-3 text-muted-foreground">{renderTokens(tk.tokens)}</blockquote>;
    case 'code': return <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs">{tk.text}</pre>;
    case 'hr': return <hr className="border-border" />;
    case 'table': {
      const t = tk as Tokens.Table;
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr>{t.header.map((c, i) => <th key={i} className="border-b py-1 pr-3 font-medium">{renderTokens(c.tokens)}</th>)}</tr></thead>
            <tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border-b py-1 pr-3">{renderTokens(c.tokens)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    case 'strong': return <strong className="font-medium text-foreground">{renderTokens(tk.tokens)}</strong>;
    case 'em': return <em>{renderTokens(tk.tokens)}</em>;
    case 'del': return <del>{renderTokens(tk.tokens)}</del>;
    case 'codespan': return <code className="rounded bg-muted px-1 text-xs">{plain(tk.text)}</code>;
    case 'br': return <br />;
    case 'link': {
      const href = safeHref((tk as Tokens.Link).href);
      const body = renderTokens(tk.tokens);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">{body}</a> : body;
    }
    case 'image': return plain((tk as Tokens.Image).text);
    case 'text': return 'tokens' in tk && tk.tokens ? renderTokens(tk.tokens) : plain((tk as Tokens.Text).text);
    default: return plain(tk.raw);
  }
}

export function SafeMarkdown({ text, className }: { text: string; className?: string }) {
  const tokens = React.useMemo(() => marked.lexer(text), [text]);
  return <div data-slot="safe-markdown" className={cn('space-y-2 break-words text-sm text-foreground', className)}>{renderTokens(tokens)}</div>;
}
