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
