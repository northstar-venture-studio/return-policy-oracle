# Cursor MCP setup

Endpoint (Streamable HTTP, no API key for the free tier): `https://returns.northstarventurestudio.com/mcp`

## Add the server

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). A copy is in [`mcp.snippet.json`](mcp.snippet.json).

```json
{
  "mcpServers": {
    "return-policy-oracle": {
      "url": "https://returns.northstarventurestudio.com/mcp"
    }
  }
}
```

Then open Cursor Settings, MCP, and confirm `return-policy-oracle` shows its two tools.

## Optional rule

Copy [`returns.mdc`](returns.mdc) to `.cursor/rules/returns.mdc` so the agent checks return policies before it recommends or checks out a purchase.

## Tools

- `verify_return_policy` — `merchant`, optional `category`, `order_value_usd`, `days_since_delivery`, `policy_url`, `policy_text`
- `compare_return_risk` — `merchants` (2 to 5), optional `category`, `price_usd`

Free tier: 10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base.
