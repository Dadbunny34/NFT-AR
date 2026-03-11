/**
 * Server-Only Configuration
 * This file is NEVER loaded in the browser - secrets are safe here
 * Only imported in API routes and server components
 */

// Validate required server env vars on startup
const requiredEnvVars = ['FAL_KEY', 'SHYFT_API_KEY', 'BANUBA_TOKEN'];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});

// API Keys - Server Only
export const API_KEYS = {
  FAL: process.env.FAL_KEY!,
  SHYFT: process.env.SHYFT_API_KEY!,
  BANUBA: process.env.BANUBA_TOKEN!,
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  FAL: 'https://fal.run',
  SHYFT: 'https://api.shyft.to',
} as const;

// Rate limiting config (server-side)
export const RATE_LIMITS = {
  GENERATE_3D: {
    maxRequests: 10,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  FETCH_NFTS: {
    maxRequests: 30,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
} as const;

// Timeouts (in ms)
export const TIMEOUTS = {
  FAL_GENERATION: 5 * 60 * 1000, // 5 minutes
  SHYFT_API: 30 * 1000, // 30 seconds
  FILE_UPLOAD: 60 * 1000, // 1 minute
} as const;

// File size limits
export const FILE_LIMITS = {
  MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
} as const;