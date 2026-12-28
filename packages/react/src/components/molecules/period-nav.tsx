import type { ReactNode } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Button } from "../ui/button";
import { ButtonGroup } from "../ui/button-group";

export interface PeriodNavLabels {
  previous: string;
  today: string;
  next: string;
}

export const DEFAULT_PERIOD_NAV_LABELS: PeriodNavLabels = { previous: "Anterior", today: "Hoy", next: "Siguiente" };

export interface PeriodNavProps {
  /** Lo que se está viendo: «22 – 28 dic» (`formatWeek`) o «Diciembre de 2026» (`formatMonth`). */
  children: ReactNode;
  onPrevious: () => void;
  /** Sin él, ya se está viendo hoy y su botón se apaga. */
  onToday?: () => void;
  onNext: () => void;
  labels?: Partial<PeriodNavLabels>;
}

/** Pasar de un periodo a otro en un calendario. Los botones van delante: no se mueven aunque cambie lo que mide la fecha. */
export function PeriodNav({ children, onPrevious, onToday, onNext, labels }: PeriodNavProps) {
  const l = { ...DEFAULT_PERIOD_NAV_LABELS, ...labels };
  return (
    <div className="flex items-center gap-3">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label={l.previous} onClick={onPrevious}>
          <CaretLeft />
        </Button>
        <Button variant="outline" disabled={!onToday} onClick={onToday}>
          {l.today}
        </Button>
        <Button variant="outline" size="icon" aria-label={l.next} onClick={onNext}>
          <CaretRight />
        </Button>
      </ButtonGroup>
      <p className="text-sm font-medium tabular-nums">{children}</p>
    </div>
  );
}
