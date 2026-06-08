# Environment Variables

Never hardcode your API key. Read it from the environment in every language.

## Setting the variable

### macOS / Linux (bash/zsh)

```bash
export OPENROUTER_API_KEY="sk-or-v1-..."
```

Add to `~/.zshrc` or `~/.bashrc` to persist.

### Windows PowerShell

```powershell
$Env:OPENROUTER_API_KEY = "sk-or-v1-..."
```

### .env file (local dev)

```
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_REFERER=https://agentilab.example
OPENROUTER_TITLE=AgentiLab
```

Add `.env` to `.gitignore`. Load it with `python-dotenv` (Python) or `dotenv` (Node).

## Reading the variable

### Python

```python
import os
api_key = os.environ["OPENROUTER_API_KEY"]   # raises if unset (good for fail-fast)
base_url = os.environ.get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
```

With dotenv:

```python
from dotenv import load_dotenv
load_dotenv()
import os
api_key = os.environ["OPENROUTER_API_KEY"]
```

### Node / JavaScript

```javascript
const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");
const baseURL = process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
```

With dotenv:

```javascript
import "dotenv/config";
```

## Recommended variable names

| Variable | Purpose | Default |
|----------|---------|---------|
| `OPENROUTER_API_KEY` | Bearer key | (required) |
| `OPENROUTER_BASE_URL` | Override base URL | `https://openrouter.ai/api/v1` |
| `OPENROUTER_REFERER` | `HTTP-Referer` value | optional |
| `OPENROUTER_TITLE` | `X-Title` value | optional |

## Fail-fast helper (Python)

```python
import os, sys

def require_env(name: str) -> str:
    val = os.environ.get(name)
    if not val:
        sys.exit(f"Missing required env var: {name}")
    return val

OPENROUTER_API_KEY = require_env("OPENROUTER_API_KEY")
```
