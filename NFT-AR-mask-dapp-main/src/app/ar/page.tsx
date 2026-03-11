"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";  // ✅ FIXED: was default import "import useAppStore from"
import MediaPipeAR from "@/components/MediaPipeAR";
import { Camera, CameraOff, ArrowLeft, Download, AlertCircle } from "lucide-react";

export default function ARPage() {
  const router = useRouter();
  const generatedModel = useAppStore((s) => s.generatedModel);  // ✅ FIXED: removed arModelUrl which doesn't exist
  const modelUrl = generatedModel?.modelUrl;

  const [arActive, setArActive] = useState(false);
  const [arReady, setArReady] = useState(false);
  const [arError, setArError] = useState<string | null>(null);

  const handleARError = useCallback((error: string) => {
    console.warn("AR error:", error);
    setArError(error);
    setArActive(false);
  }, []);

  const handleStartAR = () => {
    setArError(null);
    setArActive(true);
  };

  const handleStopAR = () => {
    setArActive(false);
    setArReady(false);
  };

  // No model available
  if (!modelUrl) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <CameraOff className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">No 3D Model Selected</h2>
        <p className="text-gray-400 mb-6">
          Generate a 3D model from an NFT first, then come back to try it as an AR mask.
        </p>
        <button
          onClick={() => router.push("/gallery")}
          className="btn-primary inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Go to Gallery
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold gradient-text mb-2">AR Face Mask</h1>
      <p className="text-gray-400 mb-6">
        Try on your 3D NFT as an augmented reality face mask using MediaPipe Face Mesh
      </p>

      {/* AR Controls */}
      <div className="flex items-center gap-3 mb-6">
        {!arActive ? (
          <button
            onClick={handleStartAR}
            className="btn-primary flex items-center gap-2"
          >
            <Camera className="w-5 h-5" /> Start AR Camera
          </button>
        ) : (
          <button
            onClick={handleStopAR}
            className="btn-secondary flex items-center gap-2"
          >
            <CameraOff className="w-5 h-5" /> Stop Camera
          </button>
        )}
      </div>

      {/* Error Alert */}
      {arError && (
        <div className="glass-card border border-red-500/30 p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-400 mb-1">AR Error</p>
            <p className="text-sm text-gray-400">{arError}</p>
            <button
              onClick={() => {
                setArError(null);
                handleStartAR();
              }}
              className="text-sm text-blue-400 hover:text-blue-300 mt-2"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* AR View */}
      {arActive && (
        <div className="glass-card p-4 mb-6">
          <MediaPipeAR
            modelUrl={modelUrl}
            onError={handleARError}
            onReady={() => setArReady(true)}
          />

          {/* AR engine indicator */}
          <div className="flex items-center justify-between mt-3 text-sm px-4">
            <span className="text-gray-500">
              Engine: MediaPipe Face Mesh + Three.js
            </span>
            {arReady && (
              <span className="text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Live
              </span>
            )}
          </div>
        </div>
      )}

      {/* Not active - show preview */}
      {!arActive && (
        <div className="glass-card p-8 text-center mb-6">
          <Camera className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-2">
            Click "Start AR Camera" to try on your 3D mask
          </p>
          <p className="text-gray-600 text-sm">
            Requires camera permission • Works best in good lighting • Free & no API keys needed
          </p>
        </div>
      )}

      {/* Model info */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Current Model</p>
            <p className="font-semibold">
              3D Model  {/* ✅ FIXED: removed sourceNft?.name which doesn't exist */}
            </p>
          </div>
          <a
            href={modelUrl}
            download
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download GLB
          </a>
        </div>
      </div>

      {/* Info Section */}
      <div className="glass-card p-4 mt-6">
        <h3 className="font-semibold mb-2">About MediaPipe AR</h3>
        <ul className="text-sm text-gray-400 space-y-1">
          <li>✓ Free & open source (Google MediaPipe)</li>
          <li>✓ No API keys required</li>
          <li>✓ 468 face landmarks for high accuracy</li>
          <li>✓ Real-time processing on your device</li>
          <li>✓ Works on mobile browsers</li>
        </ul>
      </div>
    </div>
  );
}
