/**
 * Fast non-cryptographic hashing (`Bun.hash.xxHash3`) and constant-time secret comparison.
 *
 * Uses global `crypto.timingSafeEqual` rather than importing `node:crypto` so
 * `bun compile --trim` can still drop Node's crypto and stream modules.
 */

type HashInput = string | ArrayBufferView | ArrayBufferLike

export interface HashFunctions {
  readonly xxh3: (input: HashInput) => string
  readonly timingSafeEqual: (a: Uint8Array, b: Uint8Array) => boolean
}

let native: HashFunctions = {
  xxh3: (input) => Bun.hash.xxHash3(input as Parameters<typeof Bun.hash.xxHash3>[0]).toString(16),
  timingSafeEqual: (a, b) => crypto.timingSafeEqual(a, b),
}

/** For adapters of runtimes without Bun's hashing. */
export function setHashFunctions(functions: HashFunctions): void {
  native = functions
}

/** Hash a string or binary view with Bun's native xxHash3. */
export function xxh3(input: HashInput): string {
  return native.xxh3(input)
}

/** Build a strong quoted ETag for a response body. */
export function etag(body: string | ArrayBufferView | ArrayBufferLike): string {
  return `"${xxh3(body)}"`
}

/** Constant-time equality comparison for secrets and tokens. */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.byteLength !== bufB.byteLength) return false
  return native.timingSafeEqual(bufA, bufB)
}
