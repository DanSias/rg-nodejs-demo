import "dotenv/config";

export interface AppConfig {
  port: number;
  merchantId: string | undefined;
  merchantPassword: string | undefined;
  gatewayUrl: string | undefined;
  hashSecret: string | undefined;
  nodeEnv: string;
}

// Treat empty string the same as absent — empty values in .env should not
// count as "configured".
function env(key: string): string | undefined {
  const v = process.env[key];
  return v && v.trim() !== "" ? v : undefined;
}

const config: AppConfig = {
  port: parseInt(env("PORT") ?? "3210", 10),
  merchantId: env("ROCKETGATE_MERCHANT_ID"),
  merchantPassword: env("ROCKETGATE_MERCHANT_PASSWORD"),
  gatewayUrl: env("ROCKETGATE_GATEWAY_URL"),
  hashSecret: env("ROCKETGATE_HASH_SECRET"),
  nodeEnv: process.env["NODE_ENV"] ?? "development",
};

export default config;
