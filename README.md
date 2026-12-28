# Return-Policy Verifier (Return Policy Oracle)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northstar-venture-studio-return-policy-oracle-9adbe239/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northstar-venture-studio-return-policy-oracle-9adbe239)

Pre-checkout return-policy checks for shopping agents. Return-Policy Verifier answers two questions before an agent buys:

- **`verify_return_policy`**: a merchant's return window, who pays return shipping, restocking fees (percent and estimated dollars), final-sale and category exceptions, and whether an item is still inside the window given days since delivery. Returns a `LOW_RISK` / `CAUTION` / `HIGH_FRICTION` / `UNVERIFIED` verdict, the source URL, the last-verified date, and whether the answer came from the curated dated table, a live policy-page parse, or caller-supplied policy text.
- **`compare_return_risk`**: ranks 2 to 5 merchants for one item category and price by expected return friction and cost (window length, return shipping, restocking fees, final-sale risk).

Every result carries an Ed25519-signed receipt (kid `returns-ed25519-2026-12`).

This repository is the free MIT integration pack: client configuration for Claude and Cursor, a LangChain / x402 example, curl examples, and a receipt verifier. The hosted server is the product; no API key is required for the free tier.

- Live service: https://returns.northstarventurestudio.com
- MCP endpoint (Streamable HTTP): `https://returns.northstarventurestudio.com/mcp`

## Tools and pricing

| Tool | Input | Price |
| --- | --- | --- |
| `verify_return_policy` | `merchant`, optional `category`, `order_value_usd`, `days_since_delivery`, `policy_url` (https) or `policy_text` for merchants outside the curated table | 10 free calls/day per IP, then $0.005 USDC |
| `compare_return_risk` | `merchants` (2 to 5 names or domains), optional `category`, `price_usd` | 10 free calls/day per IP, then $0.005 USDC |

The free tier is shared across both tools and counted per IP per UTC day (IPv6 bucketed by /64). Paid calls settle in USDC on Base via x402 v2.

## Install the MCP server

### Claude Code

```bash
claude mcp add --transport http return-policy-oracle https://returns.northstarventurestudio.com/mcp
```

See [`integrations/claude-mcp`](integrations/claude-mcp/README.md).

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "return-policy-oracle": {
      "url": "https://returns.northstarventurestudio.com/mcp"
    }
  }
}
```

See [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md).

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "return-policy-oracle": {
      "type": "http",
      "url": "https://returns.northstarventurestudio.com/mcp"
    }
  }
}
```

### Any MCP client

```bash
curl -s https://returns.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## HTTP and x402

```bash
# Free tier
curl -s -X POST https://returns.northstarventurestudio.com/v1/verify_return_policy \
  -H 'content-type: application/json' \
  -d '{"merchant":"Best Buy","category":"electronics","order_value_usd":499.99,"days_since_delivery":10}'

curl -s -X POST https://returns.northstarventurestudio.com/v1/compare_return_risk \
  -H 'content-type: application/json' \
  -d '{"merchants":["Amazon","Best Buy","Costco"],"category":"electronics","price_usd":800}'

# After the free tier: HTTP 402 with a PAYMENT-REQUIRED header (x402 v2).
# Retry with a PAYMENT-SIGNATURE header; a settled response includes PAYMENT-RESPONSE.
```

More curl examples: [`integrations/curl`](integrations/curl/README.md). A LangChain tool that reads the x402 payment requirements: [`integrations/langchain-x402`](integrations/langchain-x402/README.md).

## Integration kits

| Kit | Path | What it does |
| --- | --- | --- |
| Claude MCP | [`integrations/claude-mcp`](integrations/claude-mcp/README.md) | Adds the remote MCP server to Claude Code and Claude Desktop. |
| Cursor MCP | [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md) | Adds the remote MCP server to Cursor, with a rule that tells the agent when to call it. |
| LangChain / x402 | [`integrations/langchain-x402`](integrations/langchain-x402/README.md) | LangChain.js tools over the HTTP API that surface x402 payment requirements instead of paying automatically. |
| curl | [`integrations/curl`](integrations/curl/README.md) | Plain HTTP and MCP JSON-RPC examples. |
| Receipt verifier | [`integrations/verify-receipt`](integrations/verify-receipt/README.md) | Verifies Ed25519 receipts against the public JWKS. |

## Verify a receipt

```bash
curl -s -X POST https://returns.northstarventurestudio.com/v1/verify_return_policy \
  -H 'content-type: application/json' \
  -d '{"merchant":"Best Buy","category":"electronics"}' > result.json

node integrations/verify-receipt/verify-receipt.mjs result.json https://returns.northstarventurestudio.com/.well-known/returns-jwks.json
```

Exit code 0 means the signature is valid for kid `returns-ed25519-2026-12`.

## Discovery

- Agent discovery: [`/llms.txt`](https://returns.northstarventurestudio.com/llms.txt), [`/.well-known/mcp.json`](https://returns.northstarventurestudio.com/.well-known/mcp.json), [`/.well-known/agent.json`](https://returns.northstarventurestudio.com/.well-known/agent.json), [`/.well-known/agent-card.json`](https://returns.northstarventurestudio.com/.well-known/agent-card.json), [`/openapi.json`](https://returns.northstarventurestudio.com/openapi.json)
- Merchant directory: [`/v1/merchants`](https://returns.northstarventurestudio.com/v1/merchants)
- Health: [`/health`](https://returns.northstarventurestudio.com/health)
- Receipt public key: [`/.well-known/returns-jwks.json`](https://returns.northstarventurestudio.com/.well-known/returns-jwks.json)
- Official MCP Registry name: `io.github.northstar-venture-studio/return-policy-oracle`

## Data

- Curated table of 40 merchants compiled by Northstar Venture Studio from each merchant's own published return policy. Every row carries its source URL and last-verified date (2026-12-28). Home Depot, H&M, Kohl's and Uniqlo were read from Internet Archive captures of the official pages; the capture is recorded per row.
- Merchants outside the table: optional live parse of a caller-supplied https `policy_url`, or caller-supplied `policy_text`, labeled in `result_source` with low confidence. Otherwise the result is `UNVERIFIED` and no window is invented.

Results are informational summaries of published merchant return policies, not legal advice and not a guarantee. Policies change; confirm on the source URL before purchase.

## License

The integration pack in this repository is MIT licensed. See [LICENSE](LICENSE).
