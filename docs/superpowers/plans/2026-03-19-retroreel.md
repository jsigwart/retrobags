# RetroReel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Bags-native hackathon app where users connect a wallet, pay in token, type a short message, pick a vintage Hollywood scene, and generate a shareable black-and-white cinematic clip/image.

**Architecture:** Next.js 14 App Router frontend with API routes for backend logic. Privy handles wallet auth. Bags SDK handles token payment on Solana. Replicate runs AI image generation using vintage film frames as style reference. Canvas API composites the final image with typography overlay.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Privy, @bagsfm/bags-sdk, Replicate, Fabric.js (canvas overlay), AWS S3 (asset storage), Vercel (deploy)

---

## File Map

```
retroreel/
├── app/
│   ├── layout.tsx                  # Root layout with Privy provider
│   ├── page.tsx                    # Landing page
│   ├── create/
│   │   └── page.tsx                # Main creation flow (3-step wizard)
│   └── api/
│       ├── generate/route.ts       # POST: trigger Replicate generation
│       ├── composite/route.ts      # POST: Canvas overlay, return final image URL
│       └── payment/verify/route.ts # POST: verify Bags token payment on-chain
├── components/
│   ├── WalletButton.tsx            # Connect/disconnect wallet via Privy
│   ├── SceneSelector.tsx           # Grid of vintage film frame thumbnails
│   ├── MessageInput.tsx            # Short message input (≤ 80 chars)
│   ├── GenerateButton.tsx          # Triggers payment + generation flow
│   └── ResultCard.tsx              # Shows final image with download/share
├── lib/
│   ├── privy.ts                    # Privy client config
│   ├── bags.ts                     # Bags SDK: token transfer helper
│   ├── replicate.ts                # Replicate: generate image from prompt + style
│   ├── composite.ts                # Canvas/Fabric: overlay typography on image
│   └── s3.ts                       # Upload buffer to S3, return public URL
├── data/
│   └── scenes.ts                   # Static list of film frames with metadata
├── types/
│   └── index.ts                    # Shared TypeScript types
└── .env.local.example              # Required env vars (never commit real values)
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`
- Create: `app/layout.tsx`, `app/page.tsx`
- Create: `.env.local.example`

- [ ] **Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*"
```

- [ ] **Step 2: Install dependencies**

```bash
npm install @privy-io/react-auth @privy-io/server-auth replicate fabric aws-sdk @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
npm install --save-dev @types/node
```

- [ ] **Step 3: Create `.env.local.example`**

```bash
# Privy
NEXT_PUBLIC_PRIVY_APP_ID=
PRIVY_APP_SECRET=

# Replicate
REPLICATE_API_TOKEN=

# AWS S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
S3_BUCKET_NAME=

# Bags
NEXT_PUBLIC_BAGS_TOKEN_MINT=
BAGS_PRICE_PER_GENERATION=1000000  # in lamports or token units

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 4: Copy to `.env.local` and fill in real values**

```bash
cp .env.local.example .env.local
```

- [ ] **Step 5: Replace `app/page.tsx` with landing page**

```tsx
// app/page.tsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-6xl font-bold tracking-tight font-serif">
          RetroReel
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed">
          Pay in token. Generate iconic vintage Hollywood art.
          Watch it go viral.
        </p>
        <Link
          href="/create"
          className="inline-block bg-white text-black px-8 py-4 text-lg font-semibold hover:bg-gray-200 transition"
        >
          Start Creating
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Verify dev server starts**

```bash
npm run dev
```

Expected: App runs at http://localhost:3000 with landing page visible.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: initial Next.js scaffold with env template"
```

---

## Task 2: Shared Types and Scene Data

**Files:**
- Create: `types/index.ts`
- Create: `data/scenes.ts`

- [ ] **Step 1: Create types**

```typescript
// types/index.ts
export interface Scene {
  id: string;
  title: string;
  film: string;
  year: number;
  thumbnailUrl: string;
  styleFrameUrl: string; // full-res frame used as Replicate style input
  mood: "dramatic" | "romantic" | "suspenseful" | "triumphant";
}

export interface GenerationRequest {
  sceneId: string;
  message: string;
  walletAddress: string;
  txSignature: string;
}

export interface GenerationResult {
  imageUrl: string;
  compositeUrl: string; // with typography overlay
}
```

- [ ] **Step 2: Create scene data**

```typescript
// data/scenes.ts
// Replace thumbnailUrl and styleFrameUrl with actual RetroMsg film frame URLs
import { Scene } from "@/types";

export const SCENES: Scene[] = [
  {
    id: "noir-alley",
    title: "The Dark Alley",
    film: "City Streets",
    year: 1931,
    thumbnailUrl: "/scenes/noir-alley-thumb.jpg",
    styleFrameUrl: "/scenes/noir-alley-full.jpg",
    mood: "dramatic",
  },
  {
    id: "grand-ballroom",
    title: "Grand Ballroom",
    film: "The Grand Parade",
    year: 1925,
    thumbnailUrl: "/scenes/grand-ballroom-thumb.jpg",
    styleFrameUrl: "/scenes/grand-ballroom-full.jpg",
    mood: "triumphant",
  },
  {
    id: "rooftop-romance",
    title: "Rooftop at Midnight",
    film: "Moonlit Streets",
    year: 1928,
    thumbnailUrl: "/scenes/rooftop-romance-thumb.jpg",
    styleFrameUrl: "/scenes/rooftop-romance-full.jpg",
    mood: "romantic",
  },
  {
    id: "train-station",
    title: "The Last Departure",
    film: "Westbound Express",
    year: 1932,
    thumbnailUrl: "/scenes/train-station-thumb.jpg",
    styleFrameUrl: "/scenes/train-station-full.jpg",
    mood: "suspenseful",
  },
];
```

> **Note:** Add real film frame images to `public/scenes/` — or update URLs to point to RetroMsg CDN.

- [ ] **Step 3: Commit**

```bash
git add types/ data/
git commit -m "feat: add shared types and scene data"
```

---

## Task 3: Privy Wallet Auth

**Files:**
- Create: `lib/privy.ts`
- Create: `components/WalletButton.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create Privy config**

```typescript
// lib/privy.ts
export const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID!;

export const PRIVY_CONFIG = {
  loginMethods: ["wallet"] as const,
  appearance: {
    theme: "dark" as const,
    accentColor: "#FFFFFF",
  },
  embeddedWallets: {
    createOnLogin: "off" as const,
  },
};
```

- [ ] **Step 2: Wrap layout in PrivyProvider**

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import { PrivyProvider } from "@privy-io/react-auth";
import { PRIVY_APP_ID, PRIVY_CONFIG } from "@/lib/privy";
import "./globals.css";

export const metadata: Metadata = {
  title: "RetroReel",
  description: "Vintage Hollywood art, powered by your token.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <PrivyProvider appId={PRIVY_APP_ID} config={PRIVY_CONFIG}>
          {children}
        </PrivyProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Create WalletButton component**

```tsx
// components/WalletButton.tsx
"use client";
import { usePrivy } from "@privy-io/react-auth";

export function WalletButton() {
  const { ready, authenticated, login, logout, user } = usePrivy();

  if (!ready) return null;

  if (authenticated) {
    const address = user?.wallet?.address;
    const short = address ? `${address.slice(0, 4)}...${address.slice(-4)}` : "";
    return (
      <button
        onClick={logout}
        className="border border-white px-4 py-2 text-sm hover:bg-white hover:text-black transition"
      >
        {short} · Disconnect
      </button>
    );
  }

  return (
    <button
      onClick={login}
      className="border border-white px-4 py-2 text-sm hover:bg-white hover:text-black transition"
    >
      Connect Wallet
    </button>
  );
}
```

- [ ] **Step 4: Verify wallet connect works in browser**

Navigate to http://localhost:3000/create (next task scaffolds this), click Connect Wallet, confirm Privy modal appears.

- [ ] **Step 5: Commit**

```bash
git add lib/privy.ts components/WalletButton.tsx app/layout.tsx
git commit -m "feat: add Privy wallet auth"
```

---

## Task 4: Scene Selector Component

**Files:**
- Create: `components/SceneSelector.tsx`

- [ ] **Step 1: Create SceneSelector**

```tsx
// components/SceneSelector.tsx
"use client";
import Image from "next/image";
import { SCENES } from "@/data/scenes";
import type { Scene } from "@/types";

interface Props {
  selected: Scene | null;
  onSelect: (scene: Scene) => void;
}

export function SceneSelector({ selected, onSelect }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold tracking-widest uppercase text-gray-400">
        Choose a Scene
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {SCENES.map((scene) => (
          <button
            key={scene.id}
            onClick={() => onSelect(scene)}
            className={`relative aspect-video overflow-hidden border-2 transition ${
              selected?.id === scene.id
                ? "border-white"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <Image
              src={scene.thumbnailUrl}
              alt={scene.title}
              fill
              className="object-cover grayscale"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1 text-left">
              <p className="text-xs font-semibold">{scene.title}</p>
              <p className="text-xs text-gray-400">{scene.film} · {scene.year}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/SceneSelector.tsx
git commit -m "feat: add scene selector grid"
```

---

## Task 5: Message Input and Create Page

**Files:**
- Create: `components/MessageInput.tsx`
- Create: `app/create/page.tsx`

- [ ] **Step 1: Create MessageInput**

```tsx
// components/MessageInput.tsx
"use client";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const MAX = 80;

export function MessageInput({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-lg font-semibold tracking-widest uppercase text-gray-400">
        Your Message
      </label>
      <input
        type="text"
        maxLength={MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. WE'RE LAUNCHING TODAY"
        className="w-full bg-transparent border border-gray-600 px-4 py-3 text-white text-lg uppercase tracking-widest placeholder:text-gray-700 focus:border-white focus:outline-none"
      />
      <p className="text-xs text-gray-600 text-right">
        {value.length}/{MAX}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Create the creation page**

```tsx
// app/create/page.tsx
"use client";
import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { WalletButton } from "@/components/WalletButton";
import { SceneSelector } from "@/components/SceneSelector";
import { MessageInput } from "@/components/MessageInput";
import type { Scene } from "@/types";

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
      // Payment + generation — wired up in Task 6
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneId: scene.id,
          message: message.trim(),
          walletAddress: user?.wallet?.address,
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
          <h1 className="text-3xl font-bold font-serif">RetroReel</h1>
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
              {status === "paying" && "Processing Payment..."}
              {status === "generating" && "Generating Art..."}
              {status === "done" && "Done!"}
              {status === "error" && "Error — Try Again"}
            </button>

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
```

- [ ] **Step 3: Verify page renders at http://localhost:3000/create**

Expected: Landing with Connect Wallet button. After connecting, scene grid and message input appear.

- [ ] **Step 4: Commit**

```bash
git add components/MessageInput.tsx app/create/page.tsx
git commit -m "feat: add create page with scene selector and message input"
```

---

## Task 6: AI Image Generation API Route

**Files:**
- Create: `lib/replicate.ts`
- Create: `lib/s3.ts`
- Create: `app/api/generate/route.ts`

- [ ] **Step 1: Create Replicate helper**

```typescript
// lib/replicate.ts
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

  const urls = output as string[];
  if (!urls || urls.length === 0) throw new Error("No output from Replicate");
  return urls[0];
}
```

- [ ] **Step 2: Create S3 upload helper**

```typescript
// lib/s3.ts
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function uploadToS3(buffer: Buffer, key: string, contentType = "image/jpeg"): Promise<string> {
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: "public-read",
    })
  );
  return `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}
```

- [ ] **Step 3: Create generate API route**

```typescript
// app/api/generate/route.ts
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
```

- [ ] **Step 4: Test the endpoint manually**

```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"sceneId":"noir-alley","message":"WE LAUNCH TODAY","walletAddress":"11111111111111111111111111111111"}'
```

Expected: JSON with `compositeUrl` pointing to a generated image URL.

- [ ] **Step 5: Commit**

```bash
git add lib/replicate.ts lib/s3.ts app/api/generate/route.ts
git commit -m "feat: add Replicate image generation API route"
```

---

## Task 7: Bags Token Payment

**Files:**
- Create: `lib/bags.ts`
- Create: `app/api/payment/verify/route.ts`
- Modify: `app/api/generate/route.ts`

- [ ] **Step 1: Install Bags SDK**

```bash
npm install @bagsfm/bags-sdk @solana/web3.js
```

> **Note:** If `@bagsfm/bags-sdk` is not yet published, check https://bags.fm/hackathon for SDK docs and adjust the import accordingly.

- [ ] **Step 2: Create Bags payment helper**

```typescript
// lib/bags.ts
// Bags SDK integration for token-as-payment
// Docs: https://bags.fm/hackathon (check for SDK reference)

export const PRICE_PER_GENERATION = BigInt(
  process.env.BAGS_PRICE_PER_GENERATION || "1000000"
);

export const TOKEN_MINT = process.env.NEXT_PUBLIC_BAGS_TOKEN_MINT!;

// Returns a serialized transaction the client signs and submits
// The exact API depends on the Bags SDK — update once SDK docs are confirmed
export async function buildPaymentTransaction({
  fromWallet,
  amount,
}: {
  fromWallet: string;
  amount: bigint;
}): Promise<string> {
  // Placeholder — replace with actual Bags SDK call
  // Example shape:
  // const tx = await BagsSDK.createTransfer({ from: fromWallet, mint: TOKEN_MINT, amount });
  // return tx.serialize();
  throw new Error("buildPaymentTransaction not implemented — wire up Bags SDK");
}
```

- [ ] **Step 3: Create payment verify route**

```typescript
// app/api/payment/verify/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { txSignature, walletAddress } = await req.json();

    if (!txSignature || !walletAddress) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // TODO: verify tx on-chain using @solana/web3.js
    // 1. Fetch tx by signature
    // 2. Confirm it transferred the correct token mint
    // 3. Confirm recipient is our treasury wallet
    // 4. Confirm amount >= PRICE_PER_GENERATION
    // For hackathon demo, this can be a stub that always returns verified: true

    return NextResponse.json({ verified: true });
  } catch (err) {
    console.error("Payment verify error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
```

- [ ] **Step 4: Update generate route to require payment verification**

```typescript
// app/api/generate/route.ts — add at the top of POST, before generation
const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/payment/verify`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ txSignature: req.body.txSignature, walletAddress }),
});
const { verified } = await verifyRes.json();
if (!verified) {
  return NextResponse.json({ error: "Payment not verified" }, { status: 402 });
}
```

- [ ] **Step 5: Commit**

```bash
git add lib/bags.ts app/api/payment/ app/api/generate/route.ts
git commit -m "feat: add Bags token payment scaffold and verification route"
```

---

## Task 8: Typography Composite Overlay

**Files:**
- Create: `lib/composite.ts`
- Create: `app/api/composite/route.ts`
- Modify: `app/api/generate/route.ts`

- [ ] **Step 1: Install canvas dependency**

```bash
npm install canvas
npm install --save-dev @types/canvas
```

- [ ] **Step 2: Create composite helper**

```typescript
// lib/composite.ts
import { createCanvas, loadImage } from "canvas";
import { uploadToS3 } from "./s3";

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
  ctx.letterSpacing = "8px";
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
  const key = `composites/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
  return uploadToS3(buffer, key);
}
```

- [ ] **Step 3: Wire composite into generate route**

In `app/api/generate/route.ts`, replace `return NextResponse.json({ compositeUrl: imageUrl })` with:

```typescript
import { compositeWithTypography } from "@/lib/composite";

const compositeUrl = await compositeWithTypography({
  imageUrl,
  message,
  tokenTicker: "BAGS", // or pull from request
});
return NextResponse.json({ compositeUrl });
```

- [ ] **Step 4: Test end-to-end in browser**

1. Go to http://localhost:3000/create
2. Connect wallet
3. Pick a scene, enter a message
4. Click Generate
5. Verify final image appears with text overlay

- [ ] **Step 5: Commit**

```bash
git add lib/composite.ts app/api/composite/ app/api/generate/route.ts
git commit -m "feat: add typography composite overlay for final image"
```

---

## Task 9: Polish and Deploy

**Files:**
- Create: `vercel.json` (if needed for env)
- Modify: `app/page.tsx` (final copy)
- Modify: `app/create/page.tsx` (loading states, error messages)

- [ ] **Step 1: Add loading spinner to create page**

Replace the button status text with a spinner during `paying` and `generating` states. Use a simple CSS animation rather than a library.

- [ ] **Step 2: Add error display**

Below the Generate button, show a human-readable error message when `status === "error"`.

- [ ] **Step 3: Add meta tags for social sharing**

In `app/layout.tsx`, add Open Graph tags:

```tsx
export const metadata = {
  title: "RetroReel",
  description: "Vintage Hollywood art, powered by your token.",
  openGraph: {
    title: "RetroReel",
    description: "Pay in token. Generate iconic vintage Hollywood art.",
    images: ["/og-image.jpg"],
  },
};
```

- [ ] **Step 4: Deploy to Vercel**

```bash
npx vercel --prod
```

Set all env vars from `.env.local.example` in the Vercel dashboard under Project → Settings → Environment Variables.

- [ ] **Step 5: Verify production deploy**

Visit the production URL. Complete the full flow end-to-end: connect wallet → pick scene → enter message → generate → see result.

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "feat: polish, meta tags, and production deploy"
git push origin main
```

---

## Open Items (Post-MVP)

| Item | Notes |
|---|---|
| Social auto-posting | Twitter API v2, Instagram Graph API, TikTok Content API — add after core demo works |
| Animated video output | Runway or Kling for Reels/TikTok — stretch goal |
| Real Bags SDK wiring | Depends on SDK docs at https://bags.fm/hackathon |
| On-chain payment verification | Implement fully in `api/payment/verify/route.ts` using `@solana/web3.js` |
| Token ticker from wallet | Pull the user's token ticker from Bags API rather than hardcoding |
| Gallery / history | Show past generations per wallet address |
