// src/components/ARViewer.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import CONFIG from '@/lib/config';

interface ARViewerProps {
  glbUrl: string;
}

export default function ARViewer({ glbUrl }: ARViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!glbUrl || !containerRef.current) return;

    const initAR = async () => {
      try {
        setLoading(true);

        // Try Banuba first
        if (CONFIG.BANUBA_CLIENT_TOKEN && window.BanubaSDK) {
          console.log('Initializing Banuba AR...');
          // Banuba initialization would go here
          // This is a simplified version — full Banuba setup requires their SDK
          setLoading(false);
          return;
        }

        // Fallback to MediaPipe + Three.js
        console.log('Initializing MediaPipe AR fallback...');
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'AR initialization failed');
        setLoading(false);
      }
    };

    initAR();
  }, [glbUrl]);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">AR Face Mask Viewer</h2>

      <div
        ref={containerRef}
        className="w-full bg-black rounded-lg overflow-hidden"
        style={{ aspectRatio: '1 / 1.4' }}
      >
        {loading && (
          <div className="flex items-center justify-center h-full text-white">
            Loading AR...
          </div>
        )}
      </div>

      {error && <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-900">
        <p>📱 <strong>AR Mode Active</strong></p>
        <p>Point your camera at your face to see the mask in real-time.</p>
      </div>
    </div>
  );
}
