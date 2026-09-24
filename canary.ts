// Polyvocoder-binding canary verification
// Verify: fnv1a-64("café Δ 日本語") = 0x024a555471370b18d

const CANARY = "café Δ 日本語";

function fnv1a_64(s: string): bigint {
  const bytes = new TextEncoder().encode(s);
  let h = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = (1n << 64n) - 1n;
  for (const b of bytes) {
    h ^= BigInt(b);
    h = (h * prime) & mask;
  }
  return h;
}

const h = fnv1a_64(CANARY);
const verified = h === 0x024a555471370b18dn;

console.log(`fnv1a-64('${CANARY}') = 0x${h.toString(16).padStart(16, "0")}`);
console.log(`verify: ${verified ? "PASS" : "FAIL"}`);
process.exit(verified ? 0 : 1);
