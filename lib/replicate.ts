import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export async function generateVintageImage({
  prompt,
}: {
  styleImageUrl: string;
  prompt: string;
}): Promise<string> {
  const output = await replicate.run("black-forest-labs/flux-schnell", {
    input: {
      prompt: `${prompt}, black and white vintage 1930s Hollywood film still, cinematic, dramatic lighting, film grain, high contrast, no text`,
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "jpg",
      output_quality: 90,
    },
  });

  const files = output as unknown as { url: () => string }[];
  if (!files || files.length === 0) throw new Error("No output from Replicate");
  return typeof files[0] === "string" ? files[0] : files[0].url();
}
