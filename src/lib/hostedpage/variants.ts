/**
 * The four supported hosted-page checkout variants.
 *
 * All variants use the same servlet endpoint; behaviour is controlled by
 * the `purchase`, `storeCard`, and `recurring` parameter flags.
 */
export type HostedPageVariant = "purchase" | "auth" | "token" | "rebill";

export interface VariantConfig {
  /** Human-readable label shown in the UI. */
  label: string;
  /** Path portion appended to the RocketGate base domain. */
  endpointPath: string;
  /**
   * Parameters injected before canonicalization.
   * These override any same-named fields already in HostedPageParams.
   */
  additionalParams: Record<string, string>;
}

const VARIANTS: Record<HostedPageVariant, VariantConfig> = {
  purchase: {
    label: "Purchase",
    endpointPath: "/hostedpage/servlet/HostedPagePurchase",
    additionalParams: { method: "CC", purchase: "true" },
  },
  auth: {
    label: "Pre-Authorization (Auth Only)",
    endpointPath: "/hostedpage/servlet/HostedPagePurchase",
    additionalParams: { method: "CC", purchase: "false" },
  },
  token: {
    label: "Tokenization (Store Card Only)",
    endpointPath: "/hostedpage/servlet/HostedPagePurchase",
    additionalParams: { method: "CC", purchase: "false", storeCard: "true" },
  },
  rebill: {
    label: "Rebill / Subscription",
    endpointPath: "/hostedpage/servlet/HostedPagePurchase",
    additionalParams: { method: "CC", purchase: "true", recurring: "true" },
  },
};

/** Returns the config for a given variant (falls back to "purchase"). */
export function resolveVariant(variant: HostedPageVariant): VariantConfig {
  return VARIANTS[variant] ?? VARIANTS.purchase;
}

/** All variants in display order, for building dropdowns. */
export const VARIANT_OPTIONS: Array<{ value: HostedPageVariant; label: string }> = [
  { value: "purchase", label: VARIANTS.purchase.label },
  { value: "auth",     label: VARIANTS.auth.label },
  { value: "token",    label: VARIANTS.token.label },
  { value: "rebill",   label: VARIANTS.rebill.label },
];
