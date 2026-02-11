import type { HostedPageParams, HostedPageDebug } from "./types";
import { computeHash } from "./hash";
import { resolveVariant, type HostedPageVariant } from "./variants";

/** RocketGate base domains (path comes from the variant). */
const BASE_DOMAINS = {
  production: "https://secure.rocketgate.com",
  dev: "https://dev-secure.rocketgate.com",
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
 * @param params       - Checkout parameters from the form (no secret, no method/purchase).
 * @param secret       - ROCKETGATE_HASH_SECRET (never included in URL or debug output).
 * @param variant      - Checkout type; controls endpoint flags. Defaults to "purchase".
 * @param isProduction - Use production base domain when true.
 */
export function buildHostedPageUrl(
  params: HostedPageParams,
  secret: string,
  variant: HostedPageVariant = "purchase",
  isProduction = false
): BuildUrlResult {
  const { endpointPath, additionalParams } = resolveVariant(variant);

  // Merge variant flags into params BEFORE canonicalization.
  // additionalParams wins over any same-named field already in params.
  const merged: HostedPageParams = { ...params, ...additionalParams };

  const { pairs, hashInputRedacted, hash, hashEncoded } = computeHash(merged, secret);

  const domain = isProduction ? BASE_DOMAINS.production : BASE_DOMAINS.dev;
  const base = `${domain}${endpointPath}`;

  // Build query string; hash is always the final parameter.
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
