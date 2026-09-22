# @superinstance/polyvocoder (TypeScript binding)

**Schema-parity TypeScript client for the Polyvocoder universal head.**

The Polyvocoder is a JEV + numpy-VAE + multi-modality pipeline that takes a canon lore text, extracts 6 JEV features, encodes them through a learned VAE latent space, and decodes them through three modality heads:
- **TextHead**: doctrine-anchored prose templates with FNV-1a signature
- **ImageHead**: 16x16 ASCII art with 6 patterns × intensity modulation
- **AudioHead**: 4-second 16kHz multi-harmonic waveform

## Usage

```typescript
import { PolyvocoderClient } from "@superinstance/polyvocoder";

const client = new PolyvocoderClient();
const result = await client.runPipeline({
  text: "The canon gate made itself heard. The cells are scars.",
  nSamples: 3,
});
console.log(result.features); // JEV features
for (const sample of result.decodedSamples) {
  console.log(sample.text);   // doctrine-anchored prose
  console.log(sample.image);  // ASCII art
  console.log(sample.audio);  // Float32Array of audio samples
}
```

## Architecture

- Python implementation lives at [SuperInstance/polyvocoder](https://github.com/SuperInstance/polyvocoder)
- TypeScript binding mirrors the Python API for shared types
- Deploy the Python worker behind a CF Worker or other HTTP service
- Bindings enforce schema parity across languages (polyformalism!)

## License

MIT — Casey / SuperInstance, Sept 22, 2026
