/**
 * Polyvocoder TypeScript binding — client-only (talks to deployed Polyvocoder service).
 */
import type { PipelineResult, JEVFeatures, LoreInput } from './types/index';

export class PolyvocoderClient {
  constructor(private endpoint: string = 'https://polyvocoder.superinstance.dev') {}

  async runPipeline(lore: LoreInput): Promise<PipelineResult> {
    const response = await fetch(`${this.endpoint}/v1/pipeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lore),
    });
    if (!response.ok) throw new Error(`Polyvocoder error: ${response.status}`);
    return response.json();
  }

  async getJEVFeatures(text: string): Promise<JEVFeatures> {
    const response = await fetch(`${this.endpoint}/v1/jev-features`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) throw new Error(`JEV error: ${response.status}`);
    return response.json();
  }
}

export * from './types/index';
