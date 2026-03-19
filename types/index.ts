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
