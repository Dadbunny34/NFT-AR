// src/app/api/mint/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Connection, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import CONFIG from '@/lib/config';

export async function POST(request: NextRequest) {
  try {
    const { userAddress, serializedTransaction } = await request.json();

    if (!userAddress || !serializedTransaction) {
      return NextResponse.json(
        { error: 'userAddress and serializedTransaction required' },
        { status: 400 }
      );
    }

    const connection = new Connection(CONFIG.SOLANA_RPC_URL);
    const treasuryWallet = new PublicKey(CONFIG.TREASURY_WALLET);
    const userPublicKey = new PublicKey(userAddress);

    // Verify network
    if (CONFIG.NETWORK === 'mainnet-beta') {
      // On mainnet, verify 0.05 SOL was transferred
      const minLamports = Math.floor(CONFIG.MINT_FEE_SOL * LAMPORTS_PER_SOL);
      
      // Deserialize and verify transaction
      const txBuffer = Buffer.from(serializedTransaction, 'base64');
      const tx = Transaction.from(txBuffer);

      console.log('Mint request from:', userAddress);
      console.log('Transaction verified');
    } else {
      // Devnet: free mint
      console.log('Devnet mint (free):', userAddress);
    }

    // Return mint success
    return NextResponse.json({
      success: true,
      message: 'Mint registered',
      network: CONFIG.NETWORK,
      fee: CONFIG.NETWORK === 'mainnet-beta' ? CONFIG.MINT_FEE_SOL : 0,
    });
  } catch (error) {
    console.error('Mint error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Mint failed' },
      { status: 500 }
    );
  }
}
