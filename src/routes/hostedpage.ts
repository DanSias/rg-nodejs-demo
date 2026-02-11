import { Router, Request, Response } from "express";
import config from "../lib/env";
import { buildHostedPageUrl } from "../lib/hostedpage/buildUrl";
import type { HostedPageParams } from "../lib/hostedpage/types";

const router = Router();

/** Returns a timestamp-based invoice ID suitable for demo use. */
function defaultInvoiceId(): string {
  return `INV-${Date.now()}`;
}

/** Checks whether the required env vars for hosted-page are present. */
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
    missing,              // shown when env not configured
    defaults: {
      amount: "9.99",
      currency: "USD",
      invoiceId: defaultInvoiceId(),
      firstName: "Jane",
      lastName: "Demo",
      email: "jane.demo@example.com",
      address: "123 Main St",
      city: "Chicago",
      state: "IL",
      zip: "60601",
      country: "US",
      successUrl: `http://localhost:${config.port}/return/success`,
      failUrl: `http://localhost:${config.port}/return/failure`,
    },
    result: null,         // no result yet on GET
  });
});

// ── POST /hostedpage ─────────────────────────────────────────────────────────
router.post("/", (req: Request, res: Response) => {
  const missing = missingEnvVars();
  if (missing.length > 0) {
    res.render("hostedpage", {
      title: "Hosted Page Checkout",
      missing,
      defaults: req.body,
      result: null,
    });
    return;
  }

  // Validate required fields
  const {
    amount, invoiceId, firstName, lastName,
    email, address, city, state, zip, country,
    successUrl, failUrl,
    redirectImmediately, showDebug,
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
      defaults: req.body,
      result: null,
      errors,
    });
    return;
  }

  const params: HostedPageParams = {
    time: String(Date.now()),
    id: invoiceId,                         // use invoice as the customer/order id
    merch: config.merchantId!,
    amount: parseFloat(amount).toFixed(2),
    invoice: invoiceId,
    method: "CC",
    purchase: "true",
    fname: firstName,
    lname: lastName,
    ...(email    && { email }),
    ...(address  && { address }),
    ...(city     && { city }),
    ...(state    && { state }),
    ...(zip      && { zip }),
    ...(country  && { country }),
    ...(successUrl && { successUrl }),
    ...(failUrl    && { failUrl }),
  };

  const isProduction = config.nodeEnv === "production";
  const { url, debug } = buildHostedPageUrl(params, config.hashSecret!, isProduction);

  // If "Redirect immediately" was checked, just send them there.
  if (redirectImmediately === "on") {
    res.redirect(url);
    return;
  }

  res.render("hostedpage", {
    title: "Hosted Page Checkout",
    missing: [],
    defaults: req.body,
    result: {
      url,
      debug: showDebug === "on" ? debug : null,
    },
    errors: [],
  });
});

export default router;
