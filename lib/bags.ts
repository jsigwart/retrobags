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
  throw new Error("buildPaymentTransaction not implemented — wire up Bags SDK");
}
