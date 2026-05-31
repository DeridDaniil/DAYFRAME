/**
 * Generate a unique id. Prefers `crypto.randomUUID`, with a timestamp+random
 * fallback for older or non-secure-context environments.
 */
export function createId(): string {
  const c = globalThis.crypto as Crypto | undefined
  if (c && typeof c.randomUUID === 'function') {
    return c.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
