import { NextRequest, NextResponse } from "next/server";
import { SCENES } from "@/data/scenes";
import { generateVintageImage } from "@/lib/replicate";

export async function POST(req: NextRequest) {
  try {
    const { sceneId, message, walletAddress } = await req.json();

    if (!sceneId || !message || !walletAddress) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const scene = SCENES.find((s) => s.id === sceneId);
    if (!scene) {
      return NextResponse.json({ error: "Invalid scene" }, { status: 400 });
    }

    // TODO Task 7: verify token payment before generating
    // For hackathon demo, payment verification is mocked here

    const styleFrameUrl = `${process.env.NEXT_PUBLIC_APP_URL}${scene.styleFrameUrl}`;
    const imageUrl = await generateVintageImage({
      styleImageUrl: styleFrameUrl,
      prompt: `dramatic scene, the text "${message}" displayed as a title card`,
    });

    // TODO Task 8: composite typography overlay
    // For now return the raw generated image
    return NextResponse.json({ compositeUrl: imageUrl });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
