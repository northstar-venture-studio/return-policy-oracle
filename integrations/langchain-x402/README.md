# LangChain / x402 integration

LangChain.js tools that call the Return-Policy Verifier HTTP API. They use the free tier (10 calls/day per IP). When the free tier is exhausted the service returns HTTP 402 with x402 v2 payment requirements; the tools return those requirements to the agent instead of paying automatically.

## Install

```bash
cd integrations/langchain-x402
npm install
npm run demo
```

## Use in an agent

```js
import { returnPolicyTools } from "./return-policy-tools.mjs";

// Pass returnPolicyTools to your LangChain agent or bind them to a tool-calling model.
console.log(returnPolicyTools.map((t) => t.name));
```

## Paying after the free tier

`callReturnPolicy(tool, input, { paymentSignature })` accepts an x402 `PAYMENT-SIGNATURE` header value produced by your own x402 client and wallet. This kit does not hold keys and does not send payments.

Paid price: $0.005 USDC per call on Base (network `eip155:8453`).

```js
import { callReturnPolicy } from "./return-policy-tools.mjs";

const result = await callReturnPolicy("verify_return_policy", { merchant: "Best Buy", category: "electronics" });
if (result.payment_required) {
  // result.payment lists the x402 accepts[] entries: network, asset, amount, payTo.
}
```
