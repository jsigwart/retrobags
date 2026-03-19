import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export async function generateVintageImage({
  styleImageUrl,
  prompt,
}: {
  styleImageUrl: string;
  prompt: string;
}): Promise<string> {
  // Using SDXL with image-to-image for vintage style transfer
  const output = await replicate.run(
    "stability-ai/sdxl:39ed52f2319f9e599cf65be74b3e5a0f3c8a17f8",
    {
      input: {
        prompt: `${prompt}, black and white, vintage 1930s Hollywood film style, cinematic, dramatic lighting, film grain`,
        negative_prompt: "color, modern, digital, CGI, text, watermark",
        image: styleImageUrl,
        strength: 0.6,
        num_inference_steps: 30,
        guidance_scale: 7.5,
      },
    }
  );

  const urls = output as unknown as string[];
  if (!urls || urls.length === 0) throw new Error("No output from Replicate");
  return urls[0];
}
