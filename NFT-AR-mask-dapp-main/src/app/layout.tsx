// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import WalletProvider from '@/components/WalletProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NFT AR Mask dApp',
  description: 'Convert Solana NFTs to 3D models and AR face masks',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WalletProvider>
          <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
            <nav className="bg-slate-950 border-b border-slate-700 px-6 py-4">
              <div className="max-w-7xl mx-auto flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">🎭 NFT AR Mask dApp</h1>
                <div className="flex gap-4">
                  <a href="/" className="text-slate-300 hover:text-white">Home</a>
                  <a href="/gallery" className="text-slate-300 hover:text-white">Gallery</a>
                  <a href="/generate" className="text-slate-300 hover:text-white">Generate</a>
                  <a href="/ar" className="text-slate-300 hover:text-white">AR</a>
                </div>
              </div>
            </nav>
            <div className="max-w-7xl mx-auto px-6 py-12">
              {children}
            </div>
          </main>
        </WalletProvider>
      </body>
    </html>
  );
}
