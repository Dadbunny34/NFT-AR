import { NextRequest, NextResponse } from 'next/server';

const HELIUS_API_KEY = process.env.NEXT_PUBLIC_HELIUS_API_KEY || '';
const HELIUS_API_URL = 'https://mainnet.helius-rpc.com';

interface HeliusNFT {
  mint: string;
  name: string;
  symbol: string;
  uri: string;
  image: string;
  collection?: {
    verified: boolean;
    key: string;
  };
  royalty?: {
    royalty_model: string;
    target?: string;
    percent: number;
  };
}

interface HeliusResponse {
  result: HeliusNFT[];
  jsonrpc: string;
  id: string;
}

export async function GET(request: NextRequest) {
  try {
    const walletAddress = request.nextUrl.searchParams.get('wallet');
    const limit = request.nextUrl.searchParams.get('limit') || '50';

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet query parameter is required' },
        { status: 400 }
      );
    }

    if (!HELIUS_API_KEY) {
      return NextResponse.json(
        { error: 'HELIUS_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Use Helius DAS API to fetch NFTs
    const dasResponse = await fetch(`${HELIUS_API_URL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: '1',
        method: 'searchAssets',
        params: {
          ownerAddress: walletAddress,
          tokenType: 'all',
          displayOptions: {
            showFungible: false,
          },
          limit: parseInt(limit),
        },
      }),
    });

    if (!dasResponse.ok) {
      console.error('Helius DAS error:', dasResponse.status);
      return NextResponse.json(
        { error: `Helius DAS error: ${dasResponse.status}` },
        { status: dasResponse.status }
      );
    }

    const result = await dasResponse.json();

    if (result.error) {
      console.error('Helius RPC error:', result.error);
      return NextResponse.json(
        { error: `RPC error: ${result.error.message}` },
        { status: 400 }
      );
    }

    // Transform Helius assets into our NFT format
    const nfts = (result.result || [])
      .map((asset: any) => ({
        mint: asset.id,
        name: asset.content?.metadata?.name || 'Unknown',
        symbol: asset.content?.metadata?.symbol || '',
        uri: asset.content?.links?.external_url || asset.content?.json_uri || '',
        image: asset.content?.links?.image || asset.content?.metadata?.image || '',
        collection: asset.grouping?.[0] ? {
          verified: asset.verified || false,
          key: asset.grouping[0].group_value,
        } : undefined,
        royalty: asset.royalty ? {
          royalty_model: asset.royalty.royalty_model,
          target: asset.royalty.target,
          percent: asset.royalty.percent,
        } : undefined,
      }))
      .filter((nft: HeliusNFT) => nft.image); // Only include NFTs with images

    return NextResponse.json({
      walletAddress,
      count: nfts.length,
      nfts,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('GET /api/nfts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch NFTs' },
      { status: 500 }
    );
  }
}
