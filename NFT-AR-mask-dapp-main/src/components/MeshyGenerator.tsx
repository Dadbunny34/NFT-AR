// src/components/MeshyGenerator.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import CONFIG from '@/lib/config';

interface MeshyGeneratorProps {
  onModelGenerated?: (glbUrl: string, preview: string) => void;
}

export default function MeshyGenerator({ onModelGenerated }: MeshyGeneratorProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modelData, setModelData] = useState<{ glbUrl: string; preview: string } | null>(null);

  const generateModel = async () => {
    if (!imageUrl) {
      setError('Please enter an image URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/meshy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });

      if (!response.ok) throw new Error('Failed to generate model');

      const data = await response.json();
      setModelData(data);
      onModelGenerated?.(data.glbUrl, data.preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Generate 3D Model</h2>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Image URL</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        onClick={generateModel}
        disabled={loading}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Generating...' : 'Generate 3D Model'}
      </button>

      {error && <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {modelData && (
        <div className="space-y-4">
          <div className="border rounded-lg overflow-hidden">
            <Image
              src={modelData.preview}
              alt="Model preview"
              width={400}
              height={400}
              className="w-full"
            />
          </div>
          <a
            href={modelData.glbUrl}
            download="model.glb"
            className="block w-full px-4 py-2 bg-green-600 text-white text-center rounded-lg hover:bg-green-700"
          >
            Download GLB Model
          </a>
        </div>
      )}
    </div>
  );
}
