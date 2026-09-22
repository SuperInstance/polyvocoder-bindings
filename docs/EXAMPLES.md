# TypeScript Binding Examples

This document shows 10 example use cases. Each is copy-pasteable.

## Example 1: Browser

```html
<!DOCTYPE html>
<html>
<head>
  <title>Polyvocoder Demo</title>
</head>
<body>
  <textarea id="lore">The canon gate made itself heard.</textarea>
  <button id="render">Render</button>
  <pre id="output"></pre>

  <script type="module">
    import { PolyvocoderClient } from "https://esm.sh/@superinstance/polyvocoder";
    const client = new PolyvocoderClient();
    document.getElementById("render").onclick = async () => {
      const lore = document.getElementById("lore").value;
      const result = await client.runPipeline({ text: lore });
      document.getElementById("output").innerText = JSON.stringify(result, null, 2);
    };
  </script>
</body>
</html>
```

## Example 2: Node CLI

```typescript
// cli.ts
import { PolyvocoderClient } from "@superinstance/polyvocoder";

async function main() {
  const lore = process.argv[2] || "The canon gate made itself heard.";
  const client = new PolyvocoderClient();
  const result = await client.runPipeline({ text: lore, nSamples: 1 });
  console.log("JEV features:", result.features);
  console.log("Text:", result.decodedSamples[0].text);
  console.log("Image:");
  console.log(result.decodedSamples[0].image);
}

main().catch(console.error);
```

## Example 3: Cloudflare Worker

```typescript
// worker.ts
import { PolyvocoderClient } from "@superinstance/polyvocoder";

export interface Env {
  POLYVOCODER_URL: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Use POST", { status: 405 });
    }
    const { text } = await request.json() as { text: string };
    if (!text) return new Response("Missing 'text'", { status: 400 });

    const client = new PolyvocoderClient(env.POLYVOCODER_URL);
    const result = await client.runPipeline({ text, nSamples: 1 });
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  },
};
```

## Example 4: React Component

```tsx
import { useState, useEffect } from "react";
import { PolyvocoderClient, PipelineResult } from "@superinstance/polyvocoder";

function CanonRenderer({ lore }: { lore: string }) {
  const [result, setResult] = useState<PipelineResult | null>(null);

  useEffect(() => {
    const client = new PolyvocoderClient();
    client.runPipeline({ text: lore, nSamples: 1 }).then(setResult);
  }, [lore]);

  if (!result) return <div>Loading...</div>;

  return (
    <div>
      <h3>JEV Features</h3>
      <pre>{JSON.stringify(result.features, null, 2)}</pre>
      <h3>Text</h3>
      <p>{result.decodedSamples[0].text}</p>
      <h3>Image</h3>
      <pre>{result.decodedSamples[0].image}</pre>
    </div>
  );
}
```

## Example 5: Deno

```typescript
// main.ts
import { PolyvocoderClient } from "npm:@superinstance/polyvocoder";

const client = new PolyvocoderClient();
const result = await client.runPipeline({ text: "The canon gate made itself heard." });
console.log(result);
```

## Example 6: Bun

```typescript
// main.ts
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();
const result = await client.runPipeline({ text: "..." });
```

## Example 7: Vite + Vue

```vue
<template>
  <div>
    <input v-model="lore" />
    <button @click="render">Render</button>
    <pre v-if="result">{{ result }}</pre>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const lore = ref("The canon gate made itself heard.");
const result = ref(null);

async function render() {
  const client = new PolyvocoderClient();
  result.value = await client.runPipeline({ text: lore.value, nSamples: 1 });
}
</script>
```

## Example 8: Express.js Endpoint

```typescript
import express from "express";
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const app = express();
app.use(express.json());

const client = new PolyvocoderClient();

app.post("/render", async (req, res) => {
  const { text } = req.body;
  const result = await client.runPipeline({ text, nSamples: 1 });
  res.json(result);
});

app.listen(3000);
```

## Example 9: Next.js API Route

```typescript
// pages/api/render.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { PolyvocoderClient } from "@superinstance/polyvocoder";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }
  const { text } = req.body;
  const client = new PolyvocoderClient(process.env.POLYVOCODER_URL);
  const result = await client.runPipeline({ text, nSamples: 1 });
  res.json(result);
}
```

## Example 10: Web Component

```typescript
class PolyvocoderElement extends HTMLElement {
  private client = new PolyvocoderClient();

  connectedCallback() {
    this.innerHTML = `<input /><button>Render</button><pre></pre>`;
    const input = this.querySelector("input")!;
    const button = this.querySelector("button")!;
    const output = this.querySelector("pre")!;

    button.onclick = async () => {
      const result = await this.client.runPipeline({ text: input.value });
      output.innerText = JSON.stringify(result, null, 2);
    };
  }
}

customElements.define("polyvocoder-renderer", PolyvocoderElement);

// Usage: <polyvocoder-renderer></polyvocoder-renderer>
```

