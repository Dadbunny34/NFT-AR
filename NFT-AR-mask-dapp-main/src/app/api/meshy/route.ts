// src/app/api/meshy/route.ts
import { NextRequest, NextResponse } from 'next/server';
import CONFIG from '@/lib/config';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL required' },
        { status: 400 }
      );
    }

    // Call Meshy API to generate 3D model from image
    const meshyResponse = await fetch('https://api.meshy.ai/v1/image-to-3d', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.MESHY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: imageUrl,
        enable_pbr: true,
      }),
    });

    if (!meshyResponse.ok) {
      throw new Error(`Meshy API error: ${meshyResponse.statusText}`);
    }

    const meshyData = await meshyResponse.json();

    // Poll for completion (simplified — production should use webhooks)
    let taskId = meshyData.result;
    let glbUrl = '';
    let preview = '';

    // In production, use job polling or webhooks
    // For now, return pending task
    return NextResponse.json({
      taskId,
      glbUrl: glbUrl || imageUrl,
      preview: preview || imageUrl,
      status: 'pending',
    });
  } catch (error) {
    console.error('Meshy generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Generation failed' },
      { status: 500 }
    );
  }
}
