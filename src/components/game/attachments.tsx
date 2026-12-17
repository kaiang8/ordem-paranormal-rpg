import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  LoaderCircle,
  Paperclip,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { signItemFiles } from "@/lib/game.functions";
import { acceptedImageTypes, cropImage, isCutout } from "@/lib/images";
import type { Attachment, Item } from "@/lib/game";

export const maxPdfBytes = 10 * 1024 * 1024;
export const maxAttachments = 10;

async function imageSize(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Envia um anexo (imagem reduzida para até 2000 px, ou PDF de até 10 MB) para a pasta do usuário. */
export async function uploadAttachment(file: File, userId: string, folder: "items" | "gifts") {
  const name = file.name.slice(0, 200) || "anexo";
  if (file.type === "application/pdf") {
    if (file.size > maxPdfBytes) throw new Error(`${name}: o PDF passa de 10 MB.`);
    const path = `${userId}/${folder}/${crypto.randomUUID()}.pdf`;
    const { error } = await supabase.storage
      .from("portraits")
      .upload(path, file, { contentType: "application/pdf" });
    if (error) throw new Error(`${name}: o armazenamento não aceitou este PDF.`);
    return { path, name, type: "pdf" } satisfies Attachment;
  }
  if (!acceptedImageTypes.includes(file.type))
    throw new Error(`${name}: use JPG, PNG, WebP ou PDF.`);
  const { width, height } = await imageSize(file);
  const { blob, transparent } = await cropImage(file, { x: 0, y: 0, width, height }, 2000);
  const path = `${userId}/${folder}/${crypto.randomUUID()}${transparent ? "-alpha" : ""}`;
  const { error } = await supabase.storage
    .from("portraits")
    .upload(path, blob, { contentType: blob.type });
  if (error) throw new Error(`${name}: não foi possível enviar a imagem.`);
  return { path, name, type: "image" } satisfies Attachment;
}

/** Links temporários das fotos e anexos dos itens de uma ficha, pedidos ao servidor. */
export function useItemFiles(characterId: string, items: Item[], enabled: boolean) {
  const sign = useServerFn(signItemFiles);
  const key = items
    .flatMap((item) => [item.image, ...item.attachments.map((file) => file.path)])
    .filter(Boolean)
    .sort()
    .join("|");
  const { data } = useQuery({
    queryKey: ["itemFiles", characterId, key],
    queryFn: () => sign({ data: { id: characterId } }),
    enabled: enabled && key.length > 0,
    staleTime: 40 * 60 * 1000,
    refetchInterval: 40 * 60 * 1000,
  });
  return data ?? {};
}

/** Lista de anexos com botão para incluir mais (usada no editor e na entrega do mestre). */
export function AttachmentPicker({
  value,
  onChange,
  urls,
  userId,
  folder,
  disabled,
}: {
  value: Attachment[];
  onChange: (next: Attachment[]) => void;
  urls: Record<string, string>;
  userId: string | undefined;
  folder: "items" | "gifts";
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function add(files: FileList | null) {
    if (!files?.length || !userId) return;
    const room = maxAttachments - value.length;
    if (room <= 0) {
      toast.error(`Até ${maxAttachments} anexos por item.`);
      return;
    }
    setBusy(true);
    const added: Attachment[] = [];
    for (const file of [...files].slice(0, room)) {
      try {
        added.push(await uploadAttachment(file, userId, folder));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Falha ao enviar anexo.");
      }
    }
    if (added.length) onChange([...value, ...added]);
    setBusy(false);
  }
  return (
    <div className="attachment-picker">
      <span className="field-label">Anexos (JPG, PNG ou PDF)</span>
      {value.length > 0 && (
        <ul className="attachment-list">
          {value.map((file) => (
            <li key={file.path}>
              {file.type === "image" && urls[file.path] ? (
                <img src={urls[file.path]} alt="" className={isCutout(file.path) ? "cutout" : ""} />
              ) : (
                <FileText size={18} aria-hidden="true" />
              )}
              <span title={file.name}>{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remover ${file.name}`}
                disabled={disabled}
                onClick={() => onChange(value.filter((entry) => entry.path !== file.path))}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || busy || !userId || value.length >= maxAttachments}
        onClick={() => input.current?.click()}
      >
        {busy ? <LoaderCircle className="animate-spin" /> : <Paperclip />}
        {busy ? "Enviando…" : "Adicionar anexo"}
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        className="hidden"
        accept="image/png,image/jpeg,image/webp,application/pdf"
        onChange={(event) => {
          void add(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}

/** Abre os anexos de um documento em tela cheia, passando de um para outro. */
export function DocumentViewer({
  item,
  urls,
  onClose,
}: {
  item: Item | null;
  urls: Record<string, string>;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const files = item?.attachments ?? [];
  const current = files[Math.min(index, Math.max(0, files.length - 1))];
  const url = current ? urls[current.path] : "";
  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) {
          setIndex(0);
          onClose();
        }
      }}
    >
      <DialogContent className="document-viewer">
        <DialogTitle>{item?.name}</DialogTitle>
        <DialogDescription>
          {files.length > 1 ? `Anexo ${index + 1} de ${files.length}` : current?.name}
          {item?.description ? ` · ${item.description}` : ""}
        </DialogDescription>
        <div className="document-stage">
          {!current ? (
            <p className="text-muted-foreground text-sm">Este documento não tem anexos.</p>
          ) : !url ? (
            <LoaderCircle className="animate-spin" />
          ) : current.type === "pdf" ? (
            <iframe src={url} title={current.name} />
          ) : (
            <img src={url} alt={current.name} className={isCutout(current.path) ? "cutout" : ""} />
          )}
        </div>
        <div className="document-nav">
          <Button
            variant="outline"
            size="sm"
            disabled={index === 0}
            onClick={() => setIndex((value) => value - 1)}
          >
            <ChevronLeft /> Anterior
          </Button>
          {url && (
            <a className="document-open" href={url} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> Abrir em outra aba
            </a>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={index >= files.length - 1}
            onClick={() => setIndex((value) => value + 1)}
          >
            Próximo <ChevronRight />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
