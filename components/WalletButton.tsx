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
