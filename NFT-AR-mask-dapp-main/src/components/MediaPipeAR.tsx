'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader } from 'lucide-react';

interface MediaPipeARProps {
  modelUrl?: string;
  onError?: (error: string) => void;
  onReady?: () => void;
}

export default function MediaPipeAR({ modelUrl, onError, onReady }: MediaPipeARProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize camera
  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsLoading(false);
            onReady?.();
          };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to access camera';
        setError(msg);
        onError?.(msg);
      }
    };

    initCamera();

    return () => {
      // Cleanup: stop all video streams
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onError, onReady]);

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-red-500">Camera Error</h3>
          <p className="text-sm text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden flex items-center justify-center">
      {/* Video Feed */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        playsInline
        muted
      />

      {/* Canvas for Face Detection Overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-8 h-8 text-white animate-spin" />
            <p className="text-white font-semibold">Initializing AR...</p>
          </div>
        </div>
      )}

      {/* Model Info */}
      {modelUrl && (
        <div className="absolute bottom-4 left-4 bg-black/70 rounded-lg px-4 py-2 text-white text-sm">
          <p>🎭 Model loaded</p>
        </div>
      )}

      {/* UI Controls */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
          Take Photo
        </button>
      </div>
    </div>
  );
}