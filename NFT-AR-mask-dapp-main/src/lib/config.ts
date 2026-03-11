// src/lib/config.ts
export const CONFIG = {
  // Solana RPC
  SOLANA_RPC_URL: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
  
  // Treasury Wallet (receives mint fees)
  TREASURY_WALLET: process.env.NEXT_PUBLIC_TREASURY_WALLET || '7p7adLdmKzak2TwyKgmGh1JsxK59es6uYJAciG49q52a',
  
  // Mint Fee (SOL)
  MINT_FEE_SOL: 0.05,
  
  // API Keys
  FAL_KEY: process.env.FAL_KEY || '',
  BANUBA_CLIENT_TOKEN: process.env.BANUBA_CLIENT_TOKEN || '',
  MESHY_API_KEY: process.env.MESHY_API_KEY || 'msy_POuc2tQwvaTW0pqkcCCfbAMRNYUG2urUvtZh',
  
  // Network
  NETWORK: (process.env.NEXT_PUBLIC_NETWORK || 'devnet') as 'devnet' | 'mainnet-beta',
  
  // Endpoints
  METAPLEX_ENDPOINT: 'https://api.metaplex.solana.com',
  
  // Storage
  NFT_STORAGE_API_KEY: process.env.NFT_STORAGE_API_KEY || '',
  
  // Feature flags
  ENABLE_AR: true,
  ENABLE_3D_PREVIEW: true,
  ENABLE_NFT_MINT: true,
};

export default CONFIG;
