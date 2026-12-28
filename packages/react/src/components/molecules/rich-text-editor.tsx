import { useEffect, useRef, type ElementType } from "react";
import { marked } from "marked";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  CodeIcon,
  LinkSimpleIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  QuotesIcon,
  TextBIcon,
  TextHThreeIcon,
  TextHTwoIcon,
  TextItalicIcon,
} from "@phosphor-icons/react";
import { prose } from "../../lib/prose";
import { cn } from "../../lib/utils";
import { InputGroup, InputGroupAddon, InputGroupButton } from "../ui/input-group";
import { Kbd } from "../ui/kbd";
import { Separator } from "../ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const toHtml = (markdown: string): string => (markdown ? (marked.parse(markdown) as string) : "");

const turndown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
turndown.use(gfm);

/** Un botón de la barra: la orden del navegador que ejecuta y, si lo tiene, su atajo. */
interface Tool {
  label: string;
  icon: ElementType;
  command: string;
  value?: string;
  keys?: string;
}

const TOOLS: Tool[][] = [
  [
    { label: "Negrita", icon: TextBIcon, command: "bold", keys: "Ctrl B" },
    { label: "Cursiva", icon: TextItalicIcon, command: "italic", keys: "Ctrl I" },
  ],
  [
    { label: "Encabezado 2", icon: TextHTwoIcon, command: "formatBlock", value: "h2" },
    { label: "Encabezado 3", icon: TextHThreeIcon, command: "formatBlock", value: "h3" },
  ],
  [
    { label: "Lista", icon: ListBulletsIcon, command: "insertUnorderedList" },
    { label: "Lista numerada", icon: ListNumbersIcon, command: "insertOrderedList" },
  ],
  [
    { label: "Cita", icon: QuotesIcon, command: "formatBlock", value: "blockquote" },
    { label: "Código", icon: CodeIcon, command: "formatBlock", value: "pre" },
    { label: "Enlace", icon: LinkSimpleIcon, command: "createLink" },
  ],
  [
    { label: "Deshacer", icon: ArrowUUpLeftIcon, command: "undo", keys: "Ctrl Z" },
    { label: "Rehacer", icon: ArrowUUpRightIcon, command: "redo", keys: "Ctrl Y" },
  ],
];

export interface RichTextEditorProps {
  /** Markdown. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: string;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/** Escribir con formato y guardar Markdown. Es un `InputGroup` con la barra de formato arriba. */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Escribe aquí…",
  className,
  minHeight = "150px",
  disabled = false,
  ...aria
}: RichTextEditorProps) {
  const editor = useRef<HTMLDivElement>(null);
  // Lo que se teclea ya está en pantalla: solo se vuelve a pintar lo que llega de fuera.
  const typed = useRef<string>(undefined);

  useEffect(() => {
    if (!editor.current || value === typed.current) return;
    typed.current = value;
    editor.current.innerHTML = toHtml(value);
  }, [value]);

  const save = () => {
    typed.current = turndown.turndown(editor.current?.innerHTML ?? "");
    onChange(typed.current);
  };

  const run = ({ command, value }: Tool) => {
    const argument = command === "createLink" ? prompt("Dirección del enlace:") : value;
    if (command === "createLink" && !argument) return;
    document.execCommand(command, false, argument ?? undefined);
    editor.current?.focus();
    save();
  };

  return (
    <InputGroup data-disabled={disabled} className={className}>
      <InputGroupAddon align="block-start" className="flex-wrap gap-1 border-b py-2">
        {TOOLS.map((group, i) => (
          <div key={i} className="flex items-center gap-1">
            {i > 0 && <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-auto" />}
            {group.map((tool) => (
              <Tooltip key={tool.label}>
                <TooltipTrigger asChild>
                  <InputGroupButton size="icon-sm" aria-label={tool.label} disabled={disabled} onClick={() => run(tool)}>
                    <tool.icon />
                  </InputGroupButton>
                </TooltipTrigger>
                <TooltipContent>
                  {tool.label} {tool.keys && <Kbd>{tool.keys}</Kbd>}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        ))}
      </InputGroupAddon>
      <div
        ref={editor}
        role="textbox"
        aria-multiline
        aria-disabled={disabled || undefined}
        data-slot="input-group-control"
        data-placeholder={placeholder}
        contentEditable={!disabled}
        suppressContentEditableWarning
        onInput={save}
        // Ctrl+B aquí es la negrita; sin esto, además plegaría la barra lateral.
        onKeyDown={(e) => {
          if (e.key.toLowerCase() === "b" && (e.metaKey || e.ctrlKey)) e.stopPropagation();
        }}
        style={{ minHeight }}
        className={cn(
          "relative w-full overflow-auto p-3 outline-hidden",
          prose,
          "prose-code:bg-background prose-pre:bg-background",
          "empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]",
          disabled && "cursor-not-allowed opacity-50",
        )}
        {...aria}
      />
    </InputGroup>
  );
}
