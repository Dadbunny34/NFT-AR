import { create } from "zustand";  // ✅ FIXED: was "zustan" in hooks version

interface GeneratedModel {
  modelUrl: string;
  taskId: string;
}

interface NFT {
  mintAddress: string;
  name: string;
  image: string;
  symbol?: string;
  description?: string;
}

interface AppState {
  selectedNft: NFT | null;
  setSelectedNft: (nft: NFT | null) => void;
  generatedModel: GeneratedModel | null;
  setGeneratedModel: (model: GeneratedModel | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedNft: null,
  setSelectedNft: (nft) => set({ selectedNft: nft }),
  generatedModel: null,
  setGeneratedModel: (model) => set({ generatedModel: model }),
  loading: false,
  setLoading: (loading) => set({ loading }),
  error: null,
  setError: (error) => set({ error }),
}));
