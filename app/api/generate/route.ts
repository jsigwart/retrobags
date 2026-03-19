import { NextRequest, NextResponse } from "next/server";
import { SCENES } from "@/data/scenes";
import { generateVintageImage } from "@/lib/replicate";
import { compositeWithTypography } from "@/lib/composite";

export async function POST(req: NextRequest) {
  try {
    const { sceneId, message, walletAddress, txSignature } = await req.json();

    if (!sceneId || !message || !walletAddress) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const scene = SCENES.find((s) => s.id === sceneId);
    if (!scene) {
      return NextResponse.json({ error: "Invalid scene" }, { status: 400 });
    }

    const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/payment/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ txSignature, walletAddress }),
    });
    const { verified } = await verifyRes.json();
    if (!verified) {
      return NextResponse.json({ error: "Payment not verified" }, { status: 402 });
    }

    const imageUrl = await generateVintageImage({
      styleImageUrl: scene.styleFrameUrl,
      prompt: `${scene.mood} vintage Hollywood film still, cinematic scene, no text, no words, no letters, no titles`,
    });

    const compositeUrl = await compositeWithTypography({
      imageUrl,
      message,
      tokenTicker: "BAGS",
    });
    return NextResponse.json({ compositeUrl });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
