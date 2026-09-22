# @superinstance/polyvocoder (TypeScript Binding)

> **TypeScript client for the Polyvocoder universal head.**
> Schema-parity with the Python polyvocoder. Built for the Quilt substrate walker
> polyformalism fleet.

## What is this?

This is the TypeScript client for [SuperInstance/polyvocoder](https://github.com/SuperInstance/polyvocoder).
The Python polyvocoder exposes a REST API; this TypeScript package wraps that API
with full type safety.

The Python and TypeScript implementations share an identical JSON schema (see
`src/types/index.ts`). Both are pinned to the Quilt fleet canary hash
`0x024a555471370b18d` for byte-exact reproducibility.

## Quick Start

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();

const result = await client.runPipeline({
  text: "The canon gate made itself heard.",
  nSamples: 3,
});

console.log("JEV features:", result.features);
for (const sample of result.decodedSamples) {
  console.log("---");
  console.log("Text:", sample.text);
  console.log("Image:");
  console.log(sample.image);
  console.log("Audio samples:", sample.audio.length);
}
```

## Schema Parity

The TypeScript types mirror the Python dataclasses exactly:

```typescript
// src/types/index.ts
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
```

The Python side uses snake_case (`canon_worthy`); TypeScript uses camelCase
(`canonWorthy`). The JSON wire format includes both spellings for compatibility.

## Documentation

| Doc | Purpose |
|---|---|
| [A2A_GUIDE.md](./docs/A2A_GUIDE.md) | How to use this binding from your agent |
| [TYPES.md](./docs/TYPES.md) | Type definitions, schema parity |
| [EXAMPLES.md](./docs/EXAMPLES.md) | Browser, Node, Cloudflare Worker, React examples |
| [POLYFORMALISM.md](./docs/POLYFORMALISM.md) | Schema parity with Python implementation |
| [DEPLOY.md](./docs/DEPLOY.md) | How to deploy the Python backend |

## Examples

### Browser

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient("https://polyvocoder.example.com");
const result = await client.runPipeline({
  text: "The canon gate made itself heard.",
});
document.body.innerText = result.decodedSamples[0].text;
```

### Node

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();
const result = await client.runPipeline({ text: "..." });
// process result.features, result.decodedSamples
```

### Cloudflare Worker

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

export default {
  async fetch(request: Request): Promise<Response> {
    const { text } = await request.json();
    const client = new PolyvocoderClient(env.POLYVOCODER_URL);
    const result = await client.runPipeline({ text, nSamples: 1 });
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  },
};
```

### React

```tsx
import { useState, useEffect } from "react";
import { PolyvocoderClient } from "@superinstance/polyvocoder";

function CanonRenderer({ lore }: { lore: string }) {
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const client = new PolyvocoderClient();
    client.runPipeline({ text: lore, nSamples: 1 }).then(setResult);
  }, [lore]);

  if (!result) return <div>Loading...</div>;

  return (
    <div>
      <pre>{result.features}</pre>
      <pre>{result.decodedSamples[0].text}</pre>
      <pre>{result.decodedSamples[0].image}</pre>
    </div>
  );
}
```

## Fleet Canary

This binding pins to the Quilt fleet canary:
**`fnv1a-64('café Δ 日本語') = 0x024a555471370b18d`**

All polyformalism ports must reproduce this byte-exact. The TypeScript binding
inherits this from the Python implementation. See
[`docs/FLEET_CANARY.md`](../../polyvocoder/docs/FLEET_CANARY.md) in the main repo.

## Building

```bash
npm install
npm run build
```

Output is in `dist/`. Import via:

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";
```

## License

MIT — Casey / SuperInstance, Sept 22, 2026
