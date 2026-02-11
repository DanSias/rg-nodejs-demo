import crypto from "crypto";
import type { HostedPageParams } from "./types";
import { canonicalize } from "./canonicalize";

/**
 * URL-encodes a string the same way the RocketGate vendor library does:
 * - Spaces become `+` (not `%20`)
 * - !, ', (, ), * are percent-encoded (encodeURIComponent leaves them as-is)
 */
function rgEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, "%21")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29")
    .replace(/\*/g, "%2A")
    .replace(/%20/g, "+");
}

export interface HashResult {
  /** Ordered pairs used in hashing (no secret). */
  pairs: Array<[string, string]>;
  /** Raw (non-URL-encoded) string fed to SHA1 before secret appended. */
  preSecretInput: string;
  /** Full hash input string with secret replaced by placeholder (for debug). */
  hashInputRedacted: string;
  /** Base64-encoded SHA1 hash. */
  hash: string;
  /** URL-encoded form of the base64 hash (ready to embed in query string). */
  hashEncoded: string;
}

/**
 * Computes the RocketGate hosted-page HMAC-like hash.
 *
 * Algorithm (from vendor reference):
 *   1. Build "key=value&key=value&..." from canonical param pairs (raw, not encoded).
 *   2. Append "&secret=<HASH_SECRET>".
 *   3. SHA1 the resulting UTF-8 string — take raw binary output.
 *   4. Base64-encode the binary digest.
 *   5. URL-encode the base64 string for safe embedding in a query string.
 */
export function computeHash(params: HostedPageParams, secret: string): HashResult {
  const pairs = canonicalize(params);

  // Build raw (unencoded) key=value string from canonical pairs
  const preSecretInput = pairs.map(([k, v]) => `${k}=${v}`).join("&");

  const fullInput = `${preSecretInput}&secret=${secret}`;

  const sha1Binary = crypto.createHash("sha1").update(fullInput, "utf8").digest();
  const b64 = sha1Binary.toString("base64");
  const hashEncoded = rgEncode(b64);

  return {
    pairs,
    preSecretInput,
    hashInputRedacted: `${preSecretInput}&secret=****`,
    hash: b64,
    hashEncoded,
  };
}
