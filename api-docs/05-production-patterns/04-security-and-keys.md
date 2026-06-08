# Security and Keys

## Golden rule

**The API key never touches the frontend.** A `sk-or-v1-...` key in browser/mobile code can be extracted and abused, draining your credits.

## Backend proxy pattern

Put a server between clients and OpenRouter. The server holds the key, injects ranking headers, enforces allow-lists and limits, and streams responses.

```mermaid
flowchart LR
    Client[Browser / Mobile] -->|no key| Backend[Your backend]
    Backend -->|Bearer key + Referer/Title| OR[OpenRouter]
    OR --> Backend --> Client
```

See `03-code-examples/06-node-express-backend.md` for a full implementation.

## Key storage

| Environment | Where to store |
|-------------|----------------|
| Local dev | `.env` (git-ignored), shell export |
| CI | Encrypted CI secrets |
| Cloud | Secrets manager (AWS Secrets Manager, GCP Secret Manager, Vault) |
| Containers | Injected env var, not baked into image |

Never:

- Commit keys to git.
- Embed keys in client bundles or mobile apps.
- Log the full key.

## Ranking headers

Always set in your backend:

```
HTTP-Referer: https://agentilab.example
X-Title: AgentiLab
```

These identify your app for openrouter.ai analytics/leaderboards and do not expose secrets.

## Per-key limits and rotation

- Create **separate keys** per environment/service (prod, staging, each agent).
- Set a **credit limit** per key so a breach is bounded.
- **Rotate** keys on a schedule and immediately on suspected leak.
- Revoke unused keys.

## Server-side guards

```javascript
const ALLOWED = new Set(["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"]);

function validate(req) {
  if (!ALLOWED.has(req.body.model)) throw new Error("model not allowed");
  req.body.max_tokens = Math.min(req.body.max_tokens ?? 512, 1024); // hard cap
  return req;
}
```

- Allow-list models (control cost and capability).
- Cap `max_tokens` server-side.
- Authenticate and rate-limit your own clients.
- Reject requests when `/credits` balance is low.

## Incident response

1. Revoke the leaked key on the dashboard.
2. Issue a new key; update secrets.
3. Review usage via `/key` and `/generation` for unexpected spend.
4. Tighten per-key limits.

## Checklist

- Key only on the backend / secrets manager.
- Never in frontend or git.
- Per-key credit limits set.
- Models allow-listed, `max_tokens` capped.
- `HTTP-Referer` / `X-Title` set.
- Rotation policy in place.
