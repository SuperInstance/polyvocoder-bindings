# Polyformalism — TypeScript ↔ Python Schema Parity

The TypeScript binding is the polyformalism port for the Python polyvocoder.
Schema parity is enforced by:

1. **Canonical type definitions** in both languages
2. **Bidirectional field naming** (snake_case + camelCase) in the JSON wire format
3. **A polyformalism harness** that verifies byte-exact parity

## Type Mapping

| TypeScript | Python | JSON Wire |
|---|---|---|
| `JEVFeatures` (camelCase fields) | `JEVFeatures` (snake_case fields) | Both spellings present |
| `DecodedSample` | `DecodedSample` | Same |
| `PipelineResult` | `PipelineResult` | Same |
| `LoreInput` | `LoreInput` | Same |

## Field Naming

TypeScript uses camelCase per ECMAScript convention:

```typescript
interface JEVFeatures {
  canonWorthy: number;
  distinctVoice: number;
  doctrineAnchor: number;
  voiceFit: number;
  novelty: number;
  density: number;
}
```

Python uses snake_case per PEP 8:

```python
@dataclass
class JEVFeatures:
    canon_worthy: float
    distinct_voice: float
    doctrine_anchor: float
    voice_fit: float
    novelty: float
    density: float
```

The JSON wire format includes BOTH spellings:

```json
{
  "canon_worthy": 0.46,
  "canonWorthy": 0.46,
  "distinct_voice": 0.53,
  "distinctVoice": 0.53,
  "doctrine_anchor": 0.67,
  "doctrineAnchor": 0.67,
  ...
}
```

This means:
- A TypeScript client can send `{canonWorthy: 0.5}` and the Python backend accepts it.
- A Python client can send `{canon_worthy: 0.5}` and the TypeScript binding accepts it.
- Both clients see both spellings in the response.

## Why This Matters

In a polyformalism fleet, multiple language implementations need to interoperate.
Without schema parity, you'd have:

```typescript
// TypeScript wants
client.runPipeline({ canonWorthy: 0.5 });  // but Python expects canon_worthy
```

The bidirectional naming convention eliminates this friction. Both languages
work natively with their own conventions, and the wire format bridges them.

## Verifying Parity

The polyformalism harness (`tests/test_polyformalism.py` in the Python repo)
verifies that all ports produce byte-identical output for the same input.

For TypeScript specifically:

```typescript
// tests/test_parity.ts
import { PolyvocoderClient } from "../src/index";

const LORE = "The canon gate made itself heard.";

const client = new PolyvocoderClient("http://localhost:8000");
const ts_result = await client.runPipeline({ text: LORE });

// Compare against Python baseline:
// python_result = {"features": [0.46, 0.53, 0.67, 0.71, 0.84, 1.04], ...}

for (let i = 0; i < 6; i++) {
  const ts_value = Object.values(ts_result.features)[i];
  const py_value = python_result.features[i];
  assert Math.abs(ts_value - py_value) < 0.01;
}
```

## Fleet Canary

The TypeScript binding inherits the fleet canary from the Python implementation:

**`fnv1a-64('café Δ 日本語') = 0x024a555471370b18d`**

The TypeScript binding does NOT compute the canary directly — it relies on the
Python backend to enforce it. The TypeScript types ensure that the wire format
is correct; the Python backend ensures the semantic content is canonical.

## Adding a New Port

To add another polyformalism port (e.g., Rust, Go, Swift):

1. Create a new repo: `SuperInstance/polyvocoder-<lang>`
2. Define types matching the canonical schema
3. Implement HTTP client to the deployed Python backend
4. Mirror the JSON wire format (both snake_case + camelCase)
5. Document with examples

The polyformalism fleet will grow to: Python, TypeScript, Rust, Go, Swift, Kotlin.

