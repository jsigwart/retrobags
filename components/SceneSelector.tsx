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
