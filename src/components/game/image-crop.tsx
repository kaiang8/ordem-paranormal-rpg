import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Check, LoaderCircle, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cropImage } from "@/lib/images";
export type CropShape = { label: string; aspect: number };
export const portraitShapes: CropShape[] = [
  { label: "Retrato", aspect: 5 / 6 },
  { label: "Quadrado", aspect: 1 },
  { label: "Paisagem", aspect: 16 / 9 },
];
export const itemShapes: CropShape[] = [
  { label: "Quadrado", aspect: 1 },
  { label: "Retrato", aspect: 3 / 4 },
  { label: "Paisagem", aspect: 4 / 3 },
];
/** Janela para enquadrar a imagem (arrastar e dar zoom) antes de enviar. */
export function ImageCropDialog({
  file,
  title,
  shapes,
  onCancel,
  onConfirm,
}: {
  file: File | null;
  title: string;
  shapes: CropShape[];
  onCancel: () => void;
  onConfirm: (result: { blob: Blob; transparent: boolean }) => Promise<void>;
}) {
  const [source, setSource] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [shape, setShape] = useState(0);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSource(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setShape(0);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function confirm() {
    if (!file || !area) return;
    setBusy(true);
    try {
      await onConfirm(await cropImage(file, area));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={file !== null}
      onOpenChange={(open) => {
        if (!open && !busy) onCancel();
      }}
    >
      <DialogContent className="editor-modal crop-modal">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          Arraste para enquadrar e use o zoom. Imagens PNG sem fundo continuam transparentes.
        </DialogDescription>
        <div className="crop-area">
          {source && (
            <Cropper
              image={source}
              crop={crop}
              zoom={zoom}
              minZoom={0.5}
              maxZoom={4}
              restrictPosition={false}
              aspect={shapes[shape]?.aspect ?? 1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
            />
          )}
        </div>
        <div className="crop-tools">
          <div className="crop-shapes" role="group" aria-label="Formato do recorte">
            {shapes.map((option, index) => (
              <Button
                key={option.label}
                type="button"
                size="sm"
                variant={index === shape ? "secondary" : "ghost"}
                aria-pressed={index === shape}
                onClick={() => setShape(index)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <label className="crop-zoom">
            <ZoomIn size={15} aria-hidden="true" />
            <span className="sr-only">Zoom</span>
            <input
              type="range"
              min={0.5}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </label>
        </div>
        <Button disabled={busy || !area} onClick={() => void confirm()}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Check />}
          Usar imagem
        </Button>
      </DialogContent>
    </Dialog>
  );
}
