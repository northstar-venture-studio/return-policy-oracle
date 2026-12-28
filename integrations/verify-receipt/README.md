# Receipt verifier

Zero-dependency Node.js (>= 18.4) helper that checks the Ed25519 signature on a Return-Policy Verifier result against the public JWKS (kid `returns-ed25519-2026-12`).

```bash
curl -s -X POST https://returns.northstarventurestudio.com/v1/compare_return_risk \
  -H 'content-type: application/json' \
  -d '{"merchants":["Amazon","Best Buy","Costco"],"category":"electronics","price_usd":800}' > result.json

node verify-receipt.mjs result.json
```

If no JWKS is given, the verifier fetches `https://returns.northstarventurestudio.com/.well-known/returns-jwks.json`. You can pass a JWKS file or URL as the second argument.

Output is JSON, for example `{"valid":true,"kid":"returns-ed25519-2026-12"}`. Exit code 0 means valid, 1 means invalid or unverifiable, and 2 means a usage or input error.

The signature covers the canonical, key-sorted JSON of the result without its `receipt`, plus `receipt_id`, `receipt_kid`, and `issued_at` taken from the receipt.
