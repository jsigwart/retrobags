"use client";
import { useState } from "react";
import Image from "next/image";
import { usePrivy } from "@privy-io/react-auth";
import { WalletButton } from "@/components/WalletButton";
import { SceneSelector } from "@/components/SceneSelector";
import { MessageInput } from "@/components/MessageInput";
import type { Scene } from "@/types";

function Spinner() {
  return (
    <span
      className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
    />
  );
}

export default function CreatePage() {
  const { authenticated, user } = usePrivy();
  const [scene, setScene] = useState<Scene | null>(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "paying" | "generating" | "done" | "error">("idle");
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const canGenerate = authenticated && scene && message.trim().length > 0;

  async function handleGenerate() {
    if (!canGenerate) return;
    setStatus("paying");
    try {
      setStatus("generating");
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneId: scene.id,
          message: message.trim(),
          walletAddress: user?.wallet?.address,
          txSignature: "demo",
        }),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      setResultUrl(data.compositeUrl);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-black text-white px-4 py-12">
      <div className="max-w-xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <Image src="/retroreellogo.png" alt="RetroReel" width={80} height={80} />
          <WalletButton />
        </div>

        {!authenticated && (
          <p className="text-gray-500 text-center py-8">
            Connect your wallet to continue.
          </p>
        )}

        {authenticated && (
          <>
            <SceneSelector selected={scene} onSelect={setScene} />
            <MessageInput value={message} onChange={setMessage} />

            <button
              onClick={handleGenerate}
              disabled={!canGenerate || status !== "idle"}
              className="w-full bg-white text-black py-4 text-lg font-semibold tracking-widest uppercase disabled:opacity-30 hover:bg-gray-200 transition"
            >
              {status === "idle" && "Generate — Pay in Token"}
              {(status === "paying" || status === "generating") && (
                <span className="flex items-center gap-2 justify-center">
                  <Spinner />
                  {status === "paying" ? "Processing Payment..." : "Generating Art..."}
                </span>
              )}
              {status === "done" && "Done!"}
              {status === "error" && "Error — Try Again"}
            </button>

            {status === "error" && (
              <p className="text-red-400 text-sm text-center">
                Something went wrong. Check your wallet connection and try again.
              </p>
            )}

            {resultUrl && (
              <div className="space-y-4">
                <img src={resultUrl} alt="Generated art" className="w-full" />
                <a
                  href={resultUrl}
                  download="retroreel.jpg"
                  className="block text-center border border-white py-3 hover:bg-white hover:text-black transition"
                >
                  Download
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
