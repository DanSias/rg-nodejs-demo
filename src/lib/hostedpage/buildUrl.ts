import type { HostedPageParams, HostedPageDebug } from "./types";
import { computeHash } from "./hash";

/**
 * RocketGate hosted-page base URLs.
 * Use dev unless NODE_ENV is "production".
 */
const BASE_URLS = {
  production: "https://secure.rocketgate.com/hostedpage/servlet/HostedPagePurchase",
  dev: "https://dev-secure.rocketgate.com/hostedpage/servlet/HostedPagePurchase",
} as const;

/** Same URL-encoding the vendor library uses (spaces→+, extra escapes). */
function rgEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, "%21")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29")
    .replace(/\*/g, "%2A")
    .replace(/%20/g, "+");
}

export interface BuildUrlResult {
  url: string;
  debug: HostedPageDebug;
}

/**
 * Builds the complete RocketGate hosted-page URL including hash.
 *
 * @param params  - All checkout parameters (no secret).
 * @param secret  - ROCKETGATE_HASH_SECRET (never included in the returned URL
 *                  or debug object).
 * @param isProduction - Use the production base URL when true.
 */
export function buildHostedPageUrl(
  params: HostedPageParams,
  secret: string,
  isProduction = false
): BuildUrlResult {
  const { pairs, hashInputRedacted, hash, hashEncoded } = computeHash(params, secret);

  const base = isProduction ? BASE_URLS.production : BASE_URLS.dev;

  // Build query string: each pair is URL-encoded, then hash appended last.
  // No RocketGate params appear after &hash=.
  const qs = pairs.map(([k, v]) => `${k}=${rgEncode(v)}`).join("&");
  const url = `${base}?${qs}&hash=${hashEncoded}`;

  const debug: HostedPageDebug = {
    canonicalPairs: pairs,
    hashInputRedacted,
    hash,
    url,
  };

  return { url, debug };
}
