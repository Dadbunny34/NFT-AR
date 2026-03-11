// src/app/page.tsx
'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';

export default function Home() {
  const { connected } = useWallet();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-white">
          🎭 NFT → 3D → AR Mask
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          Convert your Solana NFTs into stunning 3D models, then wear them as AR face masks in real-time.
        </p>
        <div className="flex justify-center">
          <WalletMultiButton />
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="text-4xl mb-4">🖼️</div>
          <h3 className="text-xl font-bold text-white mb-2">NFT Gallery</h3>
          <p className="text-slate-400 mb-4">
            View all your Solana NFTs in one place.
          </p>
          <Link href="/gallery" className="text-blue-400 hover:text-blue-300">
            Explore →
          </Link>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="text-4xl mb-4">✨</div>
          <h3 className="text-xl font-bold text-white mb-2">3D Generation</h3>
          <p className="text-slate-400 mb-4">
            AI-powered 3D model creation from images.
          </p>
          <Link href="/generate" className="text-blue-400 hover:text-blue-300">
            Generate →
          </Link>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="text-4xl mb-4">📱</div>
          <h3 className="text-xl font-bold text-white mb-2">AR Masks</h3>
          <p className="text-slate-400 mb-4">
            Try masks in AR with your device camera.
          </p>
          <Link href="/ar" className="text-blue-400 hover:text-blue-300">
            Try AR →
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Ready to bring your NFTs to life?
        </h2>
        <p className="text-blue-100 mb-6">
          {connected ? 'You're connected! Start exploring.' : 'Connect your wallet to get started.'}
        </p>
        {connected && (
          <div className="space-x-4">
            <Link
              href="/gallery"
              className="inline-block px-6 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50"
            >
              Go to Gallery
            </Link>
            <Link
              href="/generate"
              className="inline-block px-6 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800"
            >
              Generate 3D
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
