import type { ReactNode } from "react";
import { XCircle } from "@phosphor-icons/react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

export interface LoadErrorLabels {
  retry: string;
}

export const DEFAULT_LOAD_ERROR_LABELS: LoadErrorLabels = { retry: "Reintentar" };

export interface LoadErrorProps {
  /** Qué no ha cargado: «No se han podido cargar las métricas». */
  title: ReactNode;
  /** Por qué, si se sabe. */
  description?: ReactNode;
  onRetry?: () => void;
  labels?: Partial<LoadErrorLabels>;
}

/** Algo que no ha cargado: el aviso en rojo, en el sitio de lo que falta, con «Reintentar». */
export function LoadError({ title, description, onRetry, labels }: LoadErrorProps) {
  const l = { ...DEFAULT_LOAD_ERROR_LABELS, ...labels };
  return (
    <Alert variant="destructive">
      <XCircle weight="fill" />
      <AlertTitle>{title}</AlertTitle>
      {description && <AlertDescription>{description}</AlertDescription>}
      {onRetry && (
        <AlertAction>
          <Button size="xs" variant="outline" onClick={onRetry}>
            {l.retry}
          </Button>
        </AlertAction>
      )}
    </Alert>
  );
}
