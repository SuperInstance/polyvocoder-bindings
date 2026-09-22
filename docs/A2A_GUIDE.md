# Agent-to-Agent Guide: Using the TypeScript Polyvocoder

**For**: an LLM-based agent (or agent-builder) who wants to integrate canon-aware
multi-modal generation into a TypeScript/JavaScript workflow.

## TL;DR (60-second integration)

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();  // defaults to https://polyvocoder.superinstance.dev
const result = await client.runPipeline({
  text: "Your canon lore here.",
  nSamples: 3,
});

// result.features: JEV features (6-dim)
// result.decodedSamples: array of {text, image, audio} samples
```

If you don't have the Python backend deployed yet, see [`DEPLOY.md`](DEPLOY.md)
for instructions on hosting the Python service.

## What This Actually Does

For ANY input text (your lore, your agent's output, your user's prompt), the
binding will:

1. POST `{text, nSamples}` to `/v1/pipeline`
2. Receive `{features, decodedSamples}` from the Python polyvocoder
3. Decode the response into TypeScript types (JEVFeatures, DecodedSample)
4. Return to your code

The Python backend handles the heavy lifting (JEV probe + tiny VAE + 3 modality
heads). The TypeScript binding is a thin HTTP wrapper with type safety.

## When to Use It

Use the TypeScript binding when you have:
- A TypeScript/JavaScript codebase (Node, browser, Cloudflare Worker, etc.)
- A canon lore or poetic text you want to render in text + image + audio
- A workflow where JEV canon-gating is part of the loop
- A need for full type safety in the binding

## Browser vs. Node vs. Worker

The binding uses native `fetch()` which is available in:
- Node 18+
- All modern browsers (Chrome, Firefox, Safari, Edge)
- Cloudflare Workers
- Deno
- Bun

No polyfills needed. No external dependencies.

## Architectural Patterns

### Pattern 1: Type-safe Canon Gate

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();

async function canonGate(lore: string): Promise<boolean> {
  const features = await client.getJEVFeatures(lore);
  return features.canonWorthy >= 0.7;
}

const lore = "Your lore here.";
if (await canonGate(lore)) {
  // lore is canon
  const result = await client.runPipeline({ text: lore });
  // use result
}
```

### Pattern 2: Multi-modal Memory

```typescript
class MultiModalMemory {
  private memories: Array<{
    text: string;
    features: any;
    image: string;
    audio: Float32Array;
  }> = [];

  constructor(private client: PolyvocoderClient) {}

  async remember(text: string) {
    const result = await this.client.runPipeline({ text, nSamples: 1 });
    this.memories.push({
      text,
      features: result.features,
      image: result.decodedSamples[0].image,
      audio: new Float32Array(result.decodedSamples[0].audio),
    });
  }
}
```

### Pattern 3: Cloudflare Worker Proxy

```typescript
// wrangler.toml
// [vars]
// POLYVOCODER_URL = "https://polyvocoder-internal.example.com"

import { PolyvocoderClient } from "@superinstance/polyvocoder";

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("POST only", { status: 405 });
    }
    const { text } = await request.json();
    const client = new PolyvocoderClient(env.POLYVOCODER_URL);
    try {
      const result = await client.runPipeline({ text, nSamples: 1 });
      return new Response(JSON.stringify(result), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },
};
```

## Custom Endpoint

By default, the client points to `https://polyvocoder.superinstance.dev`. Override
for local dev, staging, or self-hosted deployments:

```typescript
// Local dev
const localClient = new PolyvocoderClient("http://localhost:8000");

// Staging
const stagingClient = new PolyvocoderClient("https://staging.example.com");

// Self-hosted
const selfHostedClient = new PolyvocoderClient("https://my-deploy.example.com");
```

## Error Handling

The client throws on:
- Network errors (timeout, DNS, etc.)
- Non-2xx HTTP responses
- Malformed JSON responses

```typescript
try {
  const result = await client.runPipeline({ text });
} catch (e) {
  if (e.message.includes("503")) {
    // retry later
  } else if (e.message.includes("401")) {
    // check API key
  } else {
    // unexpected error
  }
}
```

## Streaming Audio

The `audio` field is a `Float32Array | number[]`. For audio playback:

```typescript
const sample = result.decodedSamples[0];
const audioCtx = new AudioContext();
const buffer = audioCtx.createBuffer(1, sample.audio.length, 16000);
buffer.copyToChannel(new Float32Array(sample.audio), 0);
const source = audioCtx.createBufferSource();
source.buffer = buffer;
source.connect(audioCtx.destination);
source.start();
```

For WAV files:
```typescript
function floatToWav(audio: Float32Array, sampleRate = 16000): Blob {
  const buffer = new ArrayBuffer(44 + audio.length * 2);
  const view = new DataView(buffer);
  // RIFF header
  view.setUint32(0, 0x52494646, false);  // "RIFF"
  view.setUint32(4, 36 + audio.length * 2, true);
  view.setUint32(8, 0x57415645, false);  // "WAVE"
  view.setUint32(12, 0x666d7420, false);  // "fmt "
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);  // PCM
  view.setUint16(22, 1, true);  // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(36, 0x64617461, false);  // "data"
  view.setUint32(40, audio.length * 2, true);
  // Convert float32 to int16
  for (let i = 0; i < audio.length; i++) {
    const s = Math.max(-1, Math.min(1, audio[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
```

## Common Issues

### Issue: "fetch is not defined"

**Cause**: Node version < 18.

**Fix**: Use Node 18+ or polyfill `fetch` with `node-fetch`.

### Issue: "Polyvocoder error: 401"

**Cause**: Missing or invalid API key (if your backend requires auth).

**Fix**: Configure auth on the backend. Or use a custom endpoint with auth headers.

### Issue: "Polyvocoder error: 503"

**Cause**: Backend is temporarily down (e.g., during deployment).

**Fix**: Retry with backoff:

```typescript
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt === maxRetries - 1) throw e;
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw new Error("unreachable");
}

const result = await withRetry(() => client.runPipeline({ text }));
```

