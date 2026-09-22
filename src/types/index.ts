/**
 * TypeScript types for the Polyvocoder binding.
 * Mirrors the Python Polyvocoder class.
 */

export interface JEVFeatures {
  canonWorthy: number;
  distinctVoice: number;
  doctrineAnchor: number;
  voiceFit: number;
  novelty: number;
  density: number;
}

export interface DecodedSample {
  latent: number[];
  text: string;
  image: string;
  audio: Float32Array | number[];
}

export interface PipelineResult {
  features: JEVFeatures;
  decodedSamples: DecodedSample[];
}

export interface LoreInput {
  text: string;
  seed?: number;
  nSamples?: number;
}
