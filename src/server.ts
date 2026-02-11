import express from "express";
import path from "path";
import config from "./lib/env";
import { redact } from "./lib/redact";
import indexRouter from "./routes/index";
import hostedpageRouter from "./routes/hostedpage";
import embeddedFieldsRouter from "./routes/embeddedFields";
import fullPanRouter from "./routes/fullPan";
import returnRouter from "./routes/return";

const app = express();

// Resolve paths relative to the project root regardless of whether we're
// running via `tsx` (src/) or compiled to `dist/`.
const PROJECT_ROOT = path.resolve(__dirname, "..");
const VIEWS_DIR = path.join(PROJECT_ROOT, "src", "views");
const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");

// View engine
app.set("view engine", "ejs");
app.set("views", VIEWS_DIR);

// Static assets
app.use(express.static(PUBLIC_DIR));

// Body parsers
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Routes
app.use("/", indexRouter);
app.use("/hostedpage", hostedpageRouter);
app.use("/embedded-fields", embeddedFieldsRouter);
app.use("/full-pan", fullPanRouter);
app.use("/return", returnRouter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Config inspector — secrets are always masked
app.get("/config", (_req, res) => {
  res.json({
    nodeVersion: process.version,
    nodeEnv: config.nodeEnv,
    port: config.port,
    env: {
      ROCKETGATE_MERCHANT_ID: redact(config.merchantId),
      ROCKETGATE_MERCHANT_PASSWORD: redact(config.merchantPassword),
      ROCKETGATE_GATEWAY_URL: config.gatewayUrl ?? "(missing)",
      ROCKETGATE_HASH_SECRET: redact(config.hashSecret),
    },
  });
});

app.listen(config.port, () => {
  console.log(`Server running at http://localhost:${config.port}`);
  console.log(`  NODE_ENV: ${config.nodeEnv}`);
});

export default app;
