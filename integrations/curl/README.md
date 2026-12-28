# curl examples

Base URL: `https://returns.northstarventurestudio.com`

## Health and discovery

```bash
curl -s https://returns.northstarventurestudio.com/health
curl -s https://returns.northstarventurestudio.com/llms.txt
curl -s https://returns.northstarventurestudio.com/v1/tools
curl -s https://returns.northstarventurestudio.com/v1/merchants
curl -s https://returns.northstarventurestudio.com/.well-known/returns-jwks.json
```

## Verify a return policy

```bash
curl -s -X POST https://returns.northstarventurestudio.com/v1/verify_return_policy \
  -H 'content-type: application/json' \
  -d '{"merchant":"Best Buy","category":"electronics","order_value_usd":499.99,"days_since_delivery":10}'

# Merchant outside the curated table: supply the policy page or policy text
curl -s -X POST https://returns.northstarventurestudio.com/v1/verify_return_policy \
  -H 'content-type: application/json' \
  -d '{"merchant":"Unknown Indie Store","policy_url":"https://www.academy.com/return-policy"}'
```

`merchant` accepts a merchant name or domain, for example `Best Buy` or `bestbuy.com`.

## Compare return risk

```bash
curl -s -X POST https://returns.northstarventurestudio.com/v1/compare_return_risk \
  -H 'content-type: application/json' \
  -d '{"merchants":["Amazon","Best Buy","Costco"],"category":"electronics","price_usd":800}'
```

## MCP over JSON-RPC

```bash
curl -s https://returns.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

curl -s https://returns.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"verify_return_policy","arguments":{"merchant":"Chewy"}}}'
```

## Paid calls (x402 v2)

Each tool is free for 10 calls/day per IP (shared across both tools), then costs $0.005 USDC on Base. Show the payment requirements without paying:

```bash
curl -s -i -X POST https://returns.northstarventurestudio.com/v1/verify_return_policy \
  -H 'content-type: application/json' \
  -d '{"merchant":"Best Buy"}'
```

Once the free tier is used, the response is HTTP 402 with a `PAYMENT-REQUIRED` header. A paying client retries with a `PAYMENT-SIGNATURE` header, and a settled response includes `PAYMENT-RESPONSE`.
