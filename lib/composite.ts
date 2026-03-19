import { createCanvas, loadImage } from "canvas";
import { uploadImage } from "./storage";

export async function compositeWithTypography({
  imageUrl,
  message,
  tokenTicker,
}: {
  imageUrl: string;
  message: string;
  tokenTicker?: string;
}): Promise<string> {
  const baseImage = await loadImage(imageUrl);
  const canvas = createCanvas(baseImage.width, baseImage.height);
  const ctx = canvas.getContext("2d");

  // Draw base image
  ctx.drawImage(baseImage, 0, 0);

  // Vignette overlay
  const gradient = ctx.createRadialGradient(
    baseImage.width / 2, baseImage.height / 2, baseImage.width * 0.3,
    baseImage.width / 2, baseImage.height / 2, baseImage.width * 0.8
  );
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.7)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, baseImage.width, baseImage.height);

  // Message text — centered, serif, vintage style
  const fontSize = Math.floor(baseImage.width / 12);
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(message.toUpperCase(), baseImage.width / 2, baseImage.height / 2);

  // Token ticker — bottom right, small
  if (tokenTicker) {
    ctx.font = `${Math.floor(fontSize * 0.4)}px Georgia, serif`;
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(`$${tokenTicker}`, baseImage.width - 24, baseImage.height - 24);
  }

  const buffer = canvas.toBuffer("image/jpeg", { quality: 0.92 });
  const filename = `composites/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
  return uploadImage(buffer, filename);
}
