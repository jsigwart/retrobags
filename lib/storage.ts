import { put } from "@vercel/blob";

export async function uploadImage(
  buffer: Buffer,
  filename: string,
  contentType = "image/jpeg"
): Promise<string> {
  const { url } = await put(filename, buffer, {
    access: "public",
    contentType,
  });
  return url;
}
