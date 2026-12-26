import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from "../ui/button";
import { CodeBlock, CodeBlockContent } from "../ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { ArrowsClockwise, House, Warning } from "@phosphor-icons/react";

export interface ErrorBoundaryLabels {
  title: string;
  description: string;
  technicalDetails: string;
  reload: string;
  home: string;
}

const DEFAULT_LABELS: ErrorBoundaryLabels = {
  title: 'Algo se ha roto en esta página',
  description: 'No te preocupes, tu sesión sigue activa. Esto NO te ha desconectado. Puedes volver al inicio o recargar la página.',
  technicalDetails: 'Detalles técnicos',
  reload: 'Recargar',
  home: 'Inicio',
};

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (e: Error, reset: () => void) => ReactNode;
  labels?: Partial<ErrorBoundaryLabels>;
}
type Props = ErrorBoundaryProps;
interface State { error: Error | null }

/**
 * Catches render-time errors anywhere in the tree and renders a friendly
 * error UI instead of leaving the user staring at a blank page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] React render error:', error);
    console.error('[ErrorBoundary] Component stack:', info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      const { message, stack } = this.state.error;
      const l = { ...DEFAULT_LABELS, ...this.props.labels };
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Warning />
            </EmptyMedia>
            <EmptyTitle>{l.title}</EmptyTitle>
            <EmptyDescription>{l.description}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-md">
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => { this.reset(); window.location.reload(); }}>
                <ArrowsClockwise data-icon="inline-start" />
                {l.reload}
              </Button>
              <Button onClick={() => { this.reset(); window.location.href = '/'; }}>
                <House data-icon="inline-start" />
                {l.home}
              </Button>
            </div>
            <Collapsible className="flex w-full flex-col items-center gap-2">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm">{l.technicalDetails}</Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="w-full">
                <CodeBlock size="sm">
                  <CodeBlockContent wrap className="max-h-40">
                    {[message, ...(stack?.split('\n').slice(0, 8) ?? [])].join('\n')}
                  </CodeBlockContent>
                </CodeBlock>
              </CollapsibleContent>
            </Collapsible>
          </EmptyContent>
        </Empty>
      );
    }
    return this.props.children;
  }
}
