import { NextRequest, NextResponse } from 'next/server';

const FAL_API_KEY = process.env.FAL_API_KEY || '';
const FAL_API_URL = 'https://api.fal.ai/v1/flux-pro/image-to-3d';

interface GenerateRequest {
  imageUrl: string;
  nftMint?: string;
  nftName?: string;
}

interface FalResponse {
  request_id: string;
  status: string;
  images?: Array<{ url: string }>;
  model_url?: string;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { imageUrl, nftMint, nftName } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'imageUrl is required' },
        { status: 400 }
      );
    }

    if (!FAL_API_KEY) {
      return NextResponse.json(
        { error: 'FAL_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Submit to Fal.ai Image-to-3D
    const faqResponse = await fetch(FAL_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${FAL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: imageUrl,
        // Fal.ai optional params for 3D generation quality
        enable_pbr: true,
      }),
    });

    if (!faqResponse.ok) {
      const errorText = await faqResponse.text();
      console.error('Fal.ai error:', faqResponse.status, errorText);
      return NextResponse.json(
        { error: `Fal.ai error: ${faqResponse.status}` },
        { status: faqResponse.status }
      );
    }

    const result: FalResponse = await faqResponse.json();

    // Return task ID for status polling
    return NextResponse.json({
      taskId: result.request_id,
      status: result.status,
      imageUrl,
      nftMint,
      nftName,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('POST /api/generate error:', error);
    return NextResponse.json(
      { error: 'Failed to submit generation request' },
      { status: 500 }
    );
  }
}
