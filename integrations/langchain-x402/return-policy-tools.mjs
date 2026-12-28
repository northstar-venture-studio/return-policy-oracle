// Return-Policy Verifier — LangChain.js tools over the HTTP API, with x402 payment requirements surfaced.
// MIT. Node >= 18. Requires @langchain/core and zod (see package.json).
//
// These tools never pay automatically. While the free tier lasts, a call returns the signed result.
// After the free tier, the service answers HTTP 402; the tool returns the decoded x402 v2 payment
// requirements so the calling agent (or its wallet) can decide whether to pay.
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";

export const BASE_URL = process.env.RETURN_POLICY_BASE_URL || "https://returns.northstarventurestudio.com";

function decodePaymentRequired(header) {
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    try {
      return JSON.parse(header);
    } catch {
      return { raw: header };
    }
  }
}

export async function callReturnPolicy(tool, input, { paymentSignature } = {}) {
  const headers = { "content-type": "application/json" };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;
  const res = await fetch(`${BASE_URL}/v1/${tool}`, { method: "POST", headers, body: JSON.stringify(input) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (res.status === 402) {
    return {
      status: 402,
      payment_required: true,
      payment: decodePaymentRequired(res.headers.get("payment-required")),
      body,
      note: "Free tier exhausted. Pay $0.005 USDC on Base via x402 and retry with a PAYMENT-SIGNATURE header.",
    };
  }
  return { status: res.status, ...body };
}

const verifySchema = z.object({
  merchant: z.string().describe("Merchant name or domain. Example: Best Buy, or bestbuy.com."),
  category: z.string().optional().describe("Optional item category, e.g. electronics, phones, apparel, furniture, mattress, beauty."),
  order_value_usd: z.number().min(0).max(1000000).optional().describe("Optional order value in USD, used to estimate fees in dollars."),
  days_since_delivery: z.number().int().min(0).max(3650).optional().describe("Optional days since delivery or purchase."),
  policy_url: z.string().optional().describe("Optional https return-policy URL, used only for merchants outside the curated table."),
  policy_text: z.string().max(60000).optional().describe("Optional return-policy text, used only for merchants outside the curated table."),
});

const compareSchema = z.object({
  merchants: z.array(z.string()).min(2).max(5).describe("2 to 5 merchant names or domains."),
  category: z.string().optional(),
  price_usd: z.number().min(0).max(1000000).optional().describe("Optional item price in USD used to estimate fees."),
});

export const verifyReturnPolicy = new DynamicStructuredTool({
  name: "verify_return_policy",
  description:
    "Use before a shopping agent checks out: look up a merchant's return window, who pays return shipping, restocking fees, final-sale exceptions, and whether the item is still inside the window. Returns a LOW_RISK / CAUTION / HIGH_FRICTION verdict, the source URL, the last-verified date, and an Ed25519-signed receipt.",
  schema: verifySchema,
  func: async (input) => JSON.stringify(await callReturnPolicy("verify_return_policy", input)),
});

export const compareReturnRisk = new DynamicStructuredTool({
  name: "compare_return_risk",
  description:
    "Use when a shopping agent is choosing where to buy: compare 2 to 5 merchants for one item category and price, and rank them by expected return friction and cost. Returns a ranked list with per-merchant verdicts, sources, and an Ed25519-signed receipt.",
  schema: compareSchema,
  func: async (input) => JSON.stringify(await callReturnPolicy("compare_return_risk", input)),
});

export const returnPolicyTools = [verifyReturnPolicy, compareReturnRisk];

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const verify = await verifyReturnPolicy.invoke({ merchant: "Best Buy", category: "electronics", order_value_usd: 499.99, days_since_delivery: 10 });
  const compare = await compareReturnRisk.invoke({ merchants: ["Amazon", "Best Buy", "Costco"], category: "electronics", price_usd: 800 });
  console.log(verify);
  console.log(compare);
}
