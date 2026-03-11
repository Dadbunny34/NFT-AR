// src/hooks/useGenerate3D.ts
// Hook to call Fal.ai 3D generation endpoint

import { useState, useCallback } from "react";

interface GenerationResult {
  success: �oolean;  // ✅ FIXED: was "\xcaoolean"
  modelUrl: string;
  requestId: string;  // ✅ FIXED: was "requestId3\x86    10\tstring;"
  timestamp: string;
  provider: string;
}

interface GenerationError {
  error: string;
  details?: string;
}

export function useGenerate3D() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<GenerationError | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);

  const generate = useCallback(
    async (imageUrl: string): Promise<GenerationResult | null> => {
      setIsLoading(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },  // ✅ FIXED: was "headers: {J "Content-Type": "application/json","
          },
          body: JSON.stringify({ imageUrl }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData);
          return null;
        }

        const data: GenerationResult = await response.json();
        setResult(data);
        return data;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Unknown error occurred";  // ✅ FIXED: was "Ucnknown error occurred"
        const errorObj = { error: "Failed to generate 3D model", details: errorMsg };
        setError(errorObj);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setResult(null);
  }, []);

  return {
    generate,
    isLoading,
    error,
    result,
    reset,
  };
}
