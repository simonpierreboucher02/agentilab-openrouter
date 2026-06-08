# Key and Credits

Two endpoints expose your account's usage and balance.

## `GET /key`

Returns metadata about the API key in the `Authorization` header.

```bash
curl https://openrouter.ai/api/v1/key \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{
  "data": {
    "label": "agentilab-key",
    "usage": 4.317,
    "limit": 25.0,
    "limit_remaining": 20.683,
    "is_free_tier": false
  }
}
```

| Field | Meaning |
|-------|---------|
| `label` | Key label set on the dashboard |
| `usage` | Credits used by this key |
| `limit` | Per-key credit limit (`null` if none) |
| `limit_remaining` | Credits left under the limit |
| `is_free_tier` | Whether the account is on the free tier |

## `GET /credits`

Returns account-level totals.

```bash
curl https://openrouter.ai/api/v1/credits \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{ "data": { "total_credits": 25.0, "total_usage": 4.317 } }
```

Remaining balance = `total_credits - total_usage`.

## Monitor balance (Python)

```python
import os, requests

KEY = os.environ["OPENROUTER_API_KEY"]
H = {"Authorization": f"Bearer {KEY}"}

cred = requests.get("https://openrouter.ai/api/v1/credits", headers=H, timeout=30).json()["data"]
remaining = cred["total_credits"] - cred["total_usage"]
print(f"Remaining: ${remaining:.4f}")

if remaining < 1.0:
    print("WARNING: low balance — top up or switch to :free models")
```

## Monitor balance (JavaScript)

```javascript
const H = { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` };
const res = await fetch("https://openrouter.ai/api/v1/credits", { headers: H });
const { data } = await res.json();
const remaining = data.total_credits - data.total_usage;
console.log(`Remaining: $${remaining.toFixed(4)}`);
```

Use these endpoints in a scheduled health check to alert before you run out of credits. See `05-production-patterns/01-cost-control.md`.

> Verification needed: confirm exact field names with <https://openrouter.ai/docs>.
