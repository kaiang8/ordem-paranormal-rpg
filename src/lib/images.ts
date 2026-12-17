export type CropArea = { x: number; y: number; width: number; height: number };
export const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxSourceImageBytes = 15 * 1024 * 1024;
/** Arquivos com fundo transparente levam este sufixo no nome, para a tela saber como exibi-los. */
export function isCutout(path: string) {
  return /-alpha(\.[a-z]+)?$/.test(path);
}
function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}
async function loadImage(file: Blob) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
/**
 * Recorta e reduz a imagem no navegador antes do envio. Mantém a transparência de PNG/WebP
 * e informa se a imagem final tem fundo transparente.
 */
export async function cropImage(file: Blob, area: CropArea, maxSize = 800) {
  const image = await loadImage(file);
  const scale = Math.min(1, maxSize / Math.max(area.width, area.height));
  const width = Math.max(1, Math.round(area.width * scale));
  const height = Math.max(1, Math.round(area.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Seu navegador não conseguiu processar a imagem.");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, width, height);
  let transparent = false;
  if (file.type !== "image/jpeg") {
    const pixels = context.getImageData(0, 0, width, height).data;
    let clear = 0;
    for (let index = 3; index < pixels.length; index += 16)
      if ((pixels[index] ?? 255) < 245) clear++;
    transparent = clear / (pixels.length / 16) > 0.02;
  }
  let blob = await canvasToBlob(canvas, "image/webp", 0.86);
  if (!blob || blob.type !== "image/webp")
    blob = await canvasToBlob(canvas, transparent ? "image/png" : "image/jpeg", 0.88);
  if (!blob) throw new Error("Não foi possível preparar a imagem.");
  return { blob, transparent };
}
