/** All parameters that can be passed to the RocketGate hosted page. */
export interface HostedPageParams {
  // Required
  time: string;        // Unix timestamp in ms
  id: string;          // Customer/order ID (unique per request)
  merch: string;       // Merchant ID
  amount: string;      // Decimal amount, e.g. "9.99"
  invoice: string;     // Merchant invoice ID (unique per transaction)
  method: string;      // Payment method, typically "CC"
  purchase: string;    // "true" for purchase; "false" for auth/token

  // Variant flags (injected by resolveVariant; omitted when not applicable)
  storeCard?: string;  // "true" → tokenization only
  recurring?: string;  // "true" → rebill/subscription

  // Customer
  fname: string;
  lname: string;
  email?: string;

  // Billing address
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;

  // Return URLs
  successUrl?: string;
  failUrl?: string;
}

/** Non-secret debug information returned alongside the built URL. */
export interface HostedPageDebug {
  /** Ordered key=value pairs that were hashed (secret excluded). */
  canonicalPairs: Array<[string, string]>;
  /** The full string that was hashed (secret value replaced with placeholder). */
  hashInputRedacted: string;
  /** The resulting base64-encoded SHA1 hash (safe to display). */
  hash: string;
  /** The final URL (hash included, no secrets in URL). */
  url: string;
}
