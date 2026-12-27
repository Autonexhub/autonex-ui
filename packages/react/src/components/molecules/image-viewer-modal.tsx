import { useState } from "react";
import { DownloadSimple, ImageBroken } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { Skeleton } from "../ui/skeleton";

export interface ImageViewerModalLabels {
  defaultAlt: string;
  download: string;
  loadError: string;
  close: string;
}

const DEFAULT_LABELS: ImageViewerModalLabels = {
  defaultAlt: "Imagen",
  download: "Descargar imagen",
  loadError: "No se ha podido cargar la imagen",
  close: "Cerrar",
};

export interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  /** Qué se ve: es también el título de la ventana. */
  imageAlt?: string;
  labels?: Partial<ImageViewerModalLabels>;
}

/** Ver una imagen en grande y descargarla: el `Dialog` original, más ancho. */
export const ImageViewerModal = ({ isOpen, onClose, imageUrl, imageAlt, labels }: ImageViewerModalProps) => {
  const l = { ...DEFAULT_LABELS, ...labels };
  const alt = imageAlt ?? l.defaultAlt;

  const download = () => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = imageUrl.split("/").pop() || "imagen.jpg";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl" aria-describedby={undefined} closeLabel={l.close}>
        <DialogHeader>
          <DialogTitle className="truncate pr-10 leading-normal">{alt}</DialogTitle>
        </DialogHeader>
        <Picture key={imageUrl} src={imageUrl} alt={alt} error={l.loadError} />
        <DialogFooter>
          <Button variant="outline" onClick={download}>
            <DownloadSimple data-icon="inline-start" />
            {l.download}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

function Picture({ src, alt, error }: { src: string; alt: string; error: string }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  if (state === "error") {
    return (
      <Empty className="bg-muted">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-background">
            <ImageBroken />
          </EmptyMedia>
          <EmptyTitle>{error}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <>
      {state === "loading" && <Skeleton className="aspect-video w-full rounded-3xl" />}
      <img
        src={src}
        alt={alt}
        onLoad={() => setState("ready")}
        onError={() => setState("error")}
        className={cn("max-h-[70vh] w-full rounded-3xl bg-muted object-contain", state === "loading" && "hidden")}
      />
    </>
  );
}
