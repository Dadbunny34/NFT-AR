# Setup Guide

## 1. Install Dependencies
```bash
npm install
```

## 2. Create .env.local
Copy `.env.local.example` to `.env.local`
```bash
cp .env.local.example .env.local
```

## 3. Update Environment Variables

### SHYFT_API_KEY (REQUIRED)
- Needed to fetch NFT metadata from your wallet
- Use the key from MEMORY.md: `IKKFCSQpSf5icos7`
- Or get your own free key at https://shyft.to

### FAL_API_KEY (for 3D generation)
- Get from https://fal.ai
- Used to convert 2D NFT images to 3D models

## 4. Run Development Server
```bash
npm run dev
```

Visit http://localhost:3000 and connect your wallet!

## 5. Deploy to Vercel
```bash
vercel deploy
```
