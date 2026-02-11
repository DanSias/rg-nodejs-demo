import { Router, Request, Response } from "express";
import config from "../lib/env";
import { buildHostedPageUrl } from "../lib/hostedpage/buildUrl";
import { VARIANT_OPTIONS, type HostedPageVariant } from "../lib/hostedpage/variants";
import type { HostedPageParams } from "../lib/hostedpage/types";

const router = Router();

const VALID_VARIANTS = new Set<HostedPageVariant>(["purchase", "auth", "token", "rebill"]);

function defaultInvoiceId(): string {
  return `INV-${Date.now()}`;
}

function missingEnvVars(): string[] {
  const missing: string[] = [];
  if (!config.merchantId) missing.push("ROCKETGATE_MERCHANT_ID");
  if (!config.hashSecret) missing.push("ROCKETGATE_HASH_SECRET");
  return missing;
}

// ── GET /hostedpage ──────────────────────────────────────────────────────────
router.get("/", (_req: Request, res: Response) => {
  const missing = missingEnvVars();
  res.render("hostedpage", {
    title: "Hosted Page Checkout",
    missing,
    variantOptions: VARIANT_OPTIONS,
    defaults: {
      amount: "9.99",
      invoiceId: defaultInvoiceId(),
      firstName: "Jane",
      lastName: "Demo",
      email: "jane.demo@example.com",
      address: "123 Main St",
      city: "Chicago",
      state: "IL",
      zip: "60601",
      country: "US",
      checkoutType: "purchase",
      successUrl: `http://localhost:${config.port}/return/success`,
      failUrl: `http://localhost:${config.port}/return/failure`,
    },
    result: null,
  });
});

// ── POST /hostedpage ─────────────────────────────────────────────────────────
router.post("/", (req: Request, res: Response) => {
  const missing = missingEnvVars();
  if (missing.length > 0) {
    res.render("hostedpage", {
      title: "Hosted Page Checkout",
      missing,
      variantOptions: VARIANT_OPTIONS,
      defaults: req.body,
      result: null,
    });
    return;
  }

  const {
    amount, invoiceId, firstName, lastName,
    email, address, city, state, zip, country,
    successUrl, failUrl,
    checkoutType, redirectImmediately, showDebug,
  } = req.body as Record<string, string>;

  const errors: string[] = [];
  if (!amount || isNaN(parseFloat(amount))) errors.push("Amount is required and must be a number.");
  if (!invoiceId) errors.push("Invoice ID is required.");
  if (!firstName) errors.push("First name is required.");
  if (!lastName) errors.push("Last name is required.");

  if (errors.length > 0) {
    res.render("hostedpage", {
      title: "Hosted Page Checkout",
      missing: [],
      variantOptions: VARIANT_OPTIONS,
      defaults: req.body,
      result: null,
      errors,
    });
    return;
  }

  // Coerce and validate the variant; fall back to "purchase" for unknown values.
  const variant: HostedPageVariant = VALID_VARIANTS.has(checkoutType as HostedPageVariant)
    ? (checkoutType as HostedPageVariant)
    : "purchase";

  // Build params without method/purchase — those are injected by resolveVariant.
  const params: HostedPageParams = {
    time: String(Date.now()),
    id: invoiceId,
    merch: config.merchantId!,
    amount: parseFloat(amount).toFixed(2),
    invoice: invoiceId,
    // method and purchase will be overridden by resolveVariant inside buildHostedPageUrl
    method: "CC",
    purchase: "true",
    fname: firstName,
    lname: lastName,
    ...(email      && { email }),
    ...(address    && { address }),
    ...(city       && { city }),
    ...(state      && { state }),
    ...(zip        && { zip }),
    ...(country    && { country }),
    ...(successUrl && { successUrl }),
    ...(failUrl    && { failUrl }),
  };

  const isProduction = config.nodeEnv === "production";
  const { url, debug } = buildHostedPageUrl(params, config.hashSecret!, variant, isProduction);

  if (redirectImmediately === "on") {
    res.redirect(url);
    return;
  }

  res.render("hostedpage", {
    title: "Hosted Page Checkout",
    missing: [],
    variantOptions: VARIANT_OPTIONS,
    defaults: req.body,
    result: {
      url,
      variant,
      debug: showDebug === "on" ? debug : null,
    },
    errors: [],
  });
});

export default router;
