"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useAppStore } from "@/store/useAppStore";
import Link from "next/link";

interface NFT {
  mintAddress: string;
  name: string;
  image: string;
  symbol?: string;
  description?: string;
}

export default function GalleryPage() {
  const { publicKey } = useWallet();
  const { setSelectedNft } = useAppStore();
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!publicKey) {
      setLoading(false);
      return;
    }

    const fetchNFTs = async () => {
      try {
        setLoading(true);
        setError("");
        
        const walletAddress = publicKey.toBase58();
        console.log("[GALLERY] Fetching NFTs for wallet:", walletAddress);
        
        const response = await fetch('/api/nfts?wallet=' + walletAddress);
        
        if (!response.ok) {
          throw new Error('Failed to fetch NFTs: ' + response.statusText);
        }
        
        const data = await response.json();
        console.log("[GALLERY] Fetched NFTs:", data);
        
        if (data.nfts && Array.isArray(data.nfts)) {
          setNfts(data.nfts);
        } else {
          setNfts([]);
          setError(data.error || "No NFTs found in wallet");
        }
      } catch (err) {
        console.error("[GALLERY] Error fetching NFTs:", err);
        setError(err instanceof Error ? err.message : "Failed to load NFTs");
        setNfts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNFTs();
  }, [publicKey]);

  if (!publicKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-white">Connect Your Wallet</h2>
          <p className="text-gray-400 text-lg">Connect a Solana wallet to view your NFT collection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your NFT Gallery</h1>
          <p className="text-gray-400">Select an NFT to generate a 3D model and AR mask</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading your NFTs...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-6 mb-8">
            <p className="text-red-400">{error}</p>
          </div>
        ) : nfts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No NFTs found in your wallet.</p>
            <p className="text-gray-500 text-sm mt-2">Make sure you have NFTs on Solana mainnet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {nfts.map((nft) => (
              <div
                key={nft.mintAddress}
                className="group bg-gray-800 rounded-xl overflow-hidden hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 cursor-pointer"
                onClick={() => {
                  setSelectedNft(nft);
                  window.location.href = "/generate";
                }}
              >
                <div className="relative overflow-hidden bg-gray-700 aspect-square">
                  <img
                    src={nft.image}
                    alt={nft.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium">
                      Select
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white truncate">{nft.name}</h3>
                  {nft.symbol && <p className="text-sm text-gray-400">{nft.symbol}</p>}
                  <p className="text-xs text-gray-500 mt-2 font-mono truncate">{nft.mintAddress}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
