'use client';

import React, { useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import { Mesh } from 'three';

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  return <primitive ref={groupRef} object={scene} />;
}

export default function ModelViewer({ url }: { url: string }) {
  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-700 rounded-lg">
        <p className="text-gray-400">Loading 3D model...</p>
      </div>
    );
  }

  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 50 }} style={{ width: '100%', height: '100%', borderRadius: '8px' }}>
      <Suspense fallback={<div>Loading...</div>}>
        <Model url={url} />
        <OrbitControls autoRotate />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
      </Suspense>
    </Canvas>
  (å·Ð   ¯useGLTF.preload(url);
