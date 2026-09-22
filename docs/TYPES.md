# Type Definitions

The TypeScript binding uses native TypeScript types. All types are exported
from `@superinstance/polyvocoder`.

## Core Types

### JEVFeatures

```typescript
interface JEVFeatures {
  /** Probability that the lore is canon-worthy [0, 1] */
  canonWorthy: number;

  /** Probability that the lore has distinct non-formulaic voice [0, 1] */
  distinctVoice: number;

  /** Probability that the lore is doctrine-anchored [0, 1] */
  doctrineAnchor: number;

  /** Probability that the lore matches the witness voice archetype [0, 1] */
  voiceFit: number;

  /** Probability that the lore has novel imagery [0, 1] */
  novelty: number;

  /** Image density (1.0 = single image, 2.0 = multiple, 3.0 = saturated) */
  density: number;
}
```

### DecodedSample

```typescript
interface DecodedSample {
  /** 6-dim latent vector from the VAE */
  latent: number[];

  /** Doctrine-anchored prose text */
  text: string;

  /** 16x16 ASCII art (multi-line string) */
  image: string;

  /** 16 kHz mono waveform as Float32Array (or number[] for compatibility) */
  audio: Float32Array | number[];
}
```

### PipelineResult

```typescript
interface PipelineResult {
  /** JEV features extracted from the input lore */
  features: JEVFeatures;

  /** One decoded sample per sampled latent */
  decodedSamples: DecodedSample[];
}
```

### LoreInput

```typescript
interface LoreInput {
  /** The input lore text (any length, but 50+ chars recommended) */
  text: string;

  /** Optional seed for VAE RNG (default: 42) */
  seed?: number;

  /** Number of samples to generate (default: 3) */
  nSamples?: number;
}
```

## Wire Format

When marshalling to JSON, both snake_case and camelCase spellings are present:

```json
{
  "features": {
    "canon_worthy": 0.46,
    "canonWorthy": 0.46,
    "distinct_voice": 0.53,
    "distinctVoice": 0.53,
    ...
  }
}
```

This ensures compatibility with the Python implementation (which uses snake_case)
and TypeScript/JavaScript conventions (which use camelCase).

## Class Types

### PolyvocoderClient

```typescript
class PolyvocoderClient {
  /**
   * @param endpoint Base URL of the polyvocoder service
   *                 (default: https://polyvocoder.superinstance.dev)
   */
  constructor(endpoint?: string);

  /**
   * Run the full pipeline on a lore.
   * @throws Error on non-2xx HTTP responses
   */
  async runPipeline(lore: LoreInput): Promise<PipelineResult>;

  /**
   * Extract just the JEV features for a lore.
   * Faster than runPipeline — doesn't run VAE or heads.
   */
  async getJEVFeatures(text: string): Promise<JEVFeatures>;
}
```

## Type Compatibility

The TypeScript types are byte-exact compatible with the Python dataclasses:

| TypeScript | Python | JSON wire |
|---|---|---|
| `JEVFeatures` | `JEVFeatures` | `{canon_worthy, distinct_voice, ...}` |
| `DecodedSample` | `DecodedSample` | `{latent, text, image, audio}` |
| `PipelineResult` | `PipelineResult` | `{features, decodedSamples}` |
| `LoreInput` | `LoreInput` | `{text, seed, n_samples}` |

Note the Python side uses `n_samples` (snake_case) while the TypeScript side uses
`nSamples` (camelCase). The JSON wire format includes both.

## Type Guards

Use type guards for runtime checks:

```typescript
function isJEVFeatures(obj: unknown): obj is JEVFeatures {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof (obj as any).canonWorthy === "number" &&
    typeof (obj as any).distinctVoice === "number" &&
    // ... etc
  );
}

const features: unknown = await response.json();
if (!isJEVFeatures(features)) {
  throw new Error("Invalid features response");
}
```

## Generics

The client can be parameterized for testing or mocking:

```typescript
// For tests, override fetch:
class TestPolyvocoderClient extends PolyvocoderClient {
  constructor(private mockFn: () => Promise<PipelineResult>) {
    super("http://mock");
  }

  async runPipeline(lore: LoreInput): Promise<PipelineResult> {
    return this.mockFn();
  }
}

const testClient = new TestPolyvocoderClient(async () => ({
  features: { canonWorthy: 0.5, distinctVoice: 0.5, doctrineAnchor: 0.5, voiceFit: 0.5, novelty: 0.5, density: 1.0 },
  decodedSamples: [],
}));
```

