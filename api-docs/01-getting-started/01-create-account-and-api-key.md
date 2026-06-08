# Create an Account and API Key

## Steps

1. Go to <https://openrouter.ai> and sign up (email or OAuth).
2. Add credits to your account (or rely on `:free` models for testing). Paid usage is metered against your credit balance.
3. Open the **Keys** page (<https://openrouter.ai/keys>) and create a new API key.
4. Copy the key — it looks like `sk-or-v1-xxxxxxxx...`. **It is shown once**; store it securely.
5. (Optional) Set a per-key credit limit so a runaway script cannot drain your balance.

## Key shape

| Property | Value |
|----------|-------|
| Prefix | `sk-or-v1-` |
| Header | `Authorization: Bearer sk-or-v1-...` |
| Scope | Account-wide unless you set per-key limits |

## Verify the key works

```bash
curl https://openrouter.ai/api/v1/key \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

A valid key returns something like:

```json
{
  "data": {
    "label": "my-key",
    "usage": 0.0123,
    "limit": 10,
    "limit_remaining": 9.9877,
    "is_free_tier": false
  }
}
```

## Security basics

- Never commit the key or embed it in frontend/browser code.
- Store it in an environment variable (`OPENROUTER_API_KEY`) or a secrets manager.
- Use a backend proxy for client apps (see `05-production-patterns/04-security-and-keys.md`).
- Rotate keys periodically and on any suspected leak.
- Set per-key limits for shared or automated workloads.

Next: `02-authentication.md`.
