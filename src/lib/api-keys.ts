/**
 * API Key Rotation
 *
 * Multiple keys per service. If one runs out of credits (402),
 * automatically try the next. If all fail, return null so the
 * caller can fall back gracefully.
 */

/** Parse comma-separated keys from env var */
function parseKeys(envValue: string | undefined): string[] {
  if (!envValue) return [];
  return envValue
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
}

/** Track which keys have failed (in-memory, resets on server restart) */
const exhaustedKeys = new Set<string>();

/**
 * Get the next working key for a service.
 * Returns null if all keys are exhausted.
 */
export function getNextKey(envVar: string): string | null {
  const keys = parseKeys(process.env[envVar]);
  for (const key of keys) {
    if (!exhaustedKeys.has(key)) return key;
  }
  // All exhausted — reset and try first again (maybe credits were added)
  for (const key of keys) exhaustedKeys.delete(key);
  return keys[0] || null;
}

/**
 * Mark a key as exhausted (402 / insufficient credits).
 * Returns the next available key, or null if none left.
 */
export function markKeyExhausted(envVar: string, key: string): string | null {
  exhaustedKeys.add(key);
  const keys = parseKeys(process.env[envVar]);
  for (const k of keys) {
    if (!exhaustedKeys.has(k)) return k;
  }
  return null;
}

/** Get all keys for a service (for status checks) */
export function getAllKeys(envVar: string): string[] {
  return parseKeys(process.env[envVar]);
}

/** How many keys are still available */
export function availableKeyCount(envVar: string): number {
  const keys = parseKeys(process.env[envVar]);
  return keys.filter((k) => !exhaustedKeys.has(k)).length;
}
