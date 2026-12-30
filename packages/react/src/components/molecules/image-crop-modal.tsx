import { useState, useRef, useCallback } from "react";
import { type Crop, type PixelCrop, ReactCrop, centerCrop, makeAspectCrop } from "react-image-crop";
// El CSS de react-image-crop (`react-image-crop/dist/ReactCrop.css`) lo importa el consumidor.
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";

export interface ImageCropModalLabels {
  title: string;
  description: string;
  imageAlt: string;
  cancel: string;
  processing: string;
  save: string;
  close: string;
}

export const DEFAULT_IMAGE_CROP_MODAL_LABELS: ImageCropModalLabels = {
  title: "Recortar imagen",
  description: "Mueve el recuadro hasta la parte que quieres que se vea.",
  imageAlt: "Imagen a recortar",
  cancel: "Cancelar",
  processing: "Guardando…",
  save: "Guardar",
  close: "Cerrar",
};

export interface ImageCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  labels?: Partial<ImageCropModalLabels>;
}

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export const ImageCropModal = ({
  isOpen,
  onClose,
  imageSrc,
  onCropComplete,
  labels: labelsProp,
}: ImageCropModalProps) => {
  const labels = { ...DEFAULT_IMAGE_CROP_MODAL_LABELS, ...labelsProp };
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [processing, setProcessing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, 1)); // 1:1 aspect ratio for square
  }, []);

  const getCroppedImg = async (): Promise<Blob | null> => {
    if (!completedCrop || !imgRef.current) {
      return null;
    }

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return null;
    }

    // Calculate the scale between displayed size and natural size
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    // Set output size to 400x400 max
    const outputSize = 400;
    canvas.width = outputSize;
    canvas.height = outputSize;

    // Enable image smoothing for better quality
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Draw the cropped image onto the canvas, scaling to 400x400
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      outputSize,
      outputSize
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        "image/jpeg",
        0.9 // Quality
      );
    });
  };

  const handleCropComplete = async () => {
    setProcessing(true);
    try {
      const croppedBlob = await getCroppedImg();
      if (croppedBlob) {
        onCropComplete(croppedBlob);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = () => {
    setCrop(undefined);
    setCompletedCrop(undefined);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-lg" closeLabel={labels.close}>
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <div className="relative flex max-h-[400px] justify-center overflow-auto">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}
            circularCrop={false}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt={labels.imageAlt}
              onLoad={onImageLoad}
              style={{ maxHeight: "400px", maxWidth: "100%" }}
            />
          </ReactCrop>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={processing}>
            {labels.cancel}
          </Button>
          <Button onClick={handleCropComplete} disabled={processing || !completedCrop}>
            {processing && <Spinner aria-hidden data-icon="inline-start" />}
            {processing ? labels.processing : labels.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
