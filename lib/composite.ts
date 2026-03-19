import { createCanvas, loadImage } from "canvas";
import path from "path";

export async function compositeWithTypography({
  imageUrl,
  message,
  tokenTicker,
}: {
  imageUrl: string;
  message: string;
  tokenTicker?: string;
}): Promise<string> {
  const imageRes = await fetch(imageUrl);
  if (!imageRes.ok) throw new Error(`Failed to fetch image: ${imageRes.status}`);
  const imageBuffer = Buffer.from(await imageRes.arrayBuffer());
  const baseImage = await loadImage(imageBuffer);
  const { width, height } = baseImage;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Draw base image
  ctx.drawImage(baseImage, 0, 0);

  // Dark gradient across the bottom third for text legibility
  const barHeight = height * 0.35;
  const grad = ctx.createLinearGradient(0, height - barHeight, 0, height);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, height - barHeight, width, barHeight);

  // Auto-size font to fit message on one line
  const text = message.toUpperCase();
  const maxWidth = width * 0.85;
  let fontSize = Math.floor(width / 9);
  while (fontSize > 20) {
    ctx.font = `bold ${fontSize}px Georgia, serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    fontSize -= 3;
  }

  // Message text — bottom center
  ctx.font = `bold ${fontSize}px Georgia, serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 6;
  const textY = height - Math.floor(height * 0.08);
  ctx.fillText(text, width / 2, textY);

  // Token ticker — bottom right, small, above message
  if (tokenTicker) {
    ctx.shadowBlur = 0;
    ctx.font = `${Math.floor(fontSize * 0.38)}px Georgia, serif`;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(`$${tokenTicker}`, width - 20, textY - fontSize - 8);
  }

  // Logo watermark — top right, blended so black background disappears
  try {
    const logoPath = path.join(process.cwd(), "public", "retroreellogo.png");
    const logo = await loadImage(logoPath);
    const logoSize = Math.floor(width * 0.15);
    const margin = Math.floor(width * 0.02);
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "screen"; // black in logo becomes transparent
    ctx.globalAlpha = 0.7;
    ctx.drawImage(logo, width - logoSize - margin, margin, logoSize, logoSize);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  } catch {
    // Logo not found — skip silently
  }

  const buffer = canvas.toBuffer("image/jpeg", { quality: 0.92 });
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}
