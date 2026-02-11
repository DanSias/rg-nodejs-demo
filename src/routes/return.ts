import { Router } from "express";

const router = Router();

// Only allow known safe query param keys to be passed to the view.
const SAFE_KEYS = new Set([
  "responseCode",
  "reasonCode",
  "reasonDesc",
  "authNo",
  "transactId",
  "merchantAccount",
  "approvedAmount",
  "currency",
  "cardLastFour",
  "cardType",
]);

function sanitizeParams(raw: Record<string, unknown>): Record<string, string> {
  const safe: Record<string, string> = {};
  for (const key of Object.keys(raw)) {
    if (SAFE_KEYS.has(key)) {
      safe[key] = String(raw[key]);
    }
  }
  return safe;
}

router.get("/success", (req, res) => {
  res.render("result", {
    title: "Payment Successful",
    status: "success",
    params: sanitizeParams(req.query as Record<string, unknown>),
  });
});

router.get("/failure", (req, res) => {
  res.render("result", {
    title: "Payment Failed",
    status: "failure",
    params: sanitizeParams(req.query as Record<string, unknown>),
  });
});

export default router;
