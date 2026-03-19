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
