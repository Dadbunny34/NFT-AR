// src/lib/wallet.ts
import { Connection, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { WalletContextState } from '@solana/wallet-adapter-react';
import CONFIG from './config';

export async function transferSOL(
  connection: Connection,
  wallet: WalletContextState,
  recipientAddress: string,
  amountSOL: number
): Promise<string> {
  if (!wallet.publicKey || !wallet.signTransaction) {
    throw new Error('Wallet not connected');
  }

  const recipient = new PublicKey(recipientAddress);
  const lamports = Math.floor(amountSOL * LAMPORTS_PER_SOL);

  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: wallet.publicKey,
      toPubkey: recipient,
      lamports,
    })
  );

  transaction.feePayer = wallet.publicKey;
  transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

  const signedTx = await wallet.signTransaction(transaction);
  const txId = await connection.sendRawTransaction(signedTx.serialize());

  return txId;
}

export async function getMintFeeForNetwork(): Promise<number> {
  // On devnet, minting is free. On mainnet, charge 0.05 SOL
  return CONFIG.NETWORK === 'mainnet-beta' ? CONFIG.MINT_FEE_SOL : 0;
}

export async function getTreasuryWallet(): Promise<PublicKey> {
  return new PublicKey(CONFIG.TREASURY_WALLET);
}
