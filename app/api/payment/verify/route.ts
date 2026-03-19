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
