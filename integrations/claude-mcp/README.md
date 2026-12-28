# Claude MCP setup

Return-Policy Verifier is a remote Streamable HTTP MCP server. No API key is needed for the free tier (10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base).

Endpoint: `https://returns.northstarventurestudio.com/mcp`

## Claude Code

```bash
claude mcp add --transport http return-policy-oracle https://returns.northstarventurestudio.com/mcp
claude mcp list
```

## Claude Desktop

Add to `claude_desktop_config.json` (Settings, Developer, Edit Config). Claude Desktop connects to remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "return-policy-oracle": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://returns.northstarventurestudio.com/mcp"]
    }
  }
}
```

Restart Claude Desktop after saving.

## Tools

- `verify_return_policy` — `{ "merchant": "Best Buy", "category": "electronics", "order_value_usd": 499.99, "days_since_delivery": 10 }`
- `compare_return_risk` — `{ "merchants": ["Amazon", "Best Buy", "Costco"], "category": "electronics", "price_usd": 800 }`

Ask, for example: "Before I check out, what is Best Buy's return window and restocking fee for a $500 electronics order delivered 10 days ago?"

Each result includes an Ed25519-signed receipt. Verify it with [`../verify-receipt`](../verify-receipt/README.md).
