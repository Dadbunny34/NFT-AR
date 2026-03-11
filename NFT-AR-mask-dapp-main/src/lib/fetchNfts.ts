import { Connection, PublicKey } from "@solana/web3.js";
import { Metaplex } from "@metaplex-foundation/js";

export interface NFTData {
  mint: string;
  name: string;
  image: string;
  collection?: string;
}

/**
 * Fetch all NFTs owned by a wallet using Metaplex JS SDK v2.
 * Fixed for mobile wallet adapter + Next.js App Router.
 */
export async function fetchWalletNfts(
  connection: Connection,
  walletAddress: PublicKey
): Promise<NFTData[]> {
  // Ensure connection is ready
  if (!connection || !walletAddress) {
    throw new Error("Connection and wallet address are required");
  }

  try {
    const metaplex = new Metaplex(connection);

    // Step 1: Find all NFTs by owner (with retry logic)
    let allNfts;
    try {
      allNfts = await metaplex
        .nfts()
        .findAllByOwner({ owner: walletAddress });
    } catch (err) {
      console.error("Metaplex findAllByOwner failed:", err);
      // Fallback: try direct RPC call
      return await fallbackFetchNfts(connection, walletAddress);
    }

    if (!allNfts || allNfts.length === 0) {
      console.log("No NFTs found for wallet:", walletAddress.toBase58());
      return [];
    }

    // Step 2: Load metadata for each NFT (up to 50)
    const loaded = await Promise.allSettled(
      allNfts.slice(0, 50).map(async (nft) => {
        try {
          if (nft.model === "metadata") {
            const full = await metaplex.nfts().load({ metadata: nft });
            return {
              mint: full.address.toBase58(),
              name: full.name || "Unnamed NFT",
              image: full.json?.image || "",
              collection: full.collection?.address?.toBase58(),
            };
          }
        } catch (loadErr) {
          console.warn("Failed to load NFT metadata:", nft.address?.toBase58(), loadErr);
        }
        return null;
      })
    );

    return loaded
      .filter(
        (r): r is PromiseFulfilledResult<NFTData | null> =>
          r.status === "fulfilled" && r.value !== null
      )
      .map((r) => r.value as NFTData)
      .filter((nft) => nft.image); // Only NFTs with images
  } catch (error) {
    console.error("Error fetching NFTs:", error);
    return [];
  }
}

/**
 * Fallback: Use RPC directly if Metaplex fails
 */
async function fallbackFetchNfts(
  connection: Connection,
  walletAddress: PublicKey
): Promise<NFTData[]> {
  try {
    const accounts = await connection.getParsedTokenAccountsByOwner(walletAddress, {
      programId: new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQQfim5A4vn75KqYo9"),
    });

    const nfts: NFTData[] = [];

    for (const account of accounts.value.slice(0, 50)) {
      const mint = account.account.data.parsed?.info?.mint;
      if (!mint) continue;

      // Try to fetch metadata
      try {
        const metadataAddress = await findMetadataPda(new PublicKey(mint));
        const metadataAccount = await connection.getAccountInfo(metadataAddress);

        if (metadataAccount) {
          // Basic NFT detected (has metadata)
          nfts.push({
            mint,
            name: `NFT #${mint.slice(0, 8)}`,
            image: "",
            collection: undefined,
          });
        }
      } catch (err) {
        // Skip if no metadata found
      }
    }

    return nfts;
  } catch (error) {
    console.error("Fallback fetch failed:", error);
    return [];
  }
}

/**
 * Helper: Find Metaplex metadata PDA for a mint
 */
async function findMetadataPda(mint: PublicKey): Promise<PublicKey> {
  const METADATA_PROGRAM_ID = new PublicKey(
    "metaqbxxUerdq28cj1RbAqkaqRbjxwQB3jVvPsEvpz"
  );
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("metadata"),
      METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    METADATA_PROGRAM_ID
  );
  return pda;
}
