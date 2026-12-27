# Connecting AkhadaAI to Sarvam Indus Cowork (MCP)

AkhadaAI exposes a stateless, zero-auth JSON-RPC `2.0` **Model Context Protocol (MCP)** server natively over HTTPS so **Sarvam Indus Cowork** can inspect your workouts, calculate progressive overload PRs, check Indian thali macros, and run **Sarvam Prism** excuse audits directly inside Cowork.

## Live MCP Endpoint

- **Primary URL (HTTPS):** `https://akhada.neptuneinfotech.in/mcp`
- **Backend Direct URL:** `https://akhada.neptuneinfotech.in/api/mcp`
- **Authentication:** `None` (No sign-in / public hackathon connector)
- **Transport:** HTTP Streamable JSON-RPC `2.0` (`GET` discovery + `POST` RPC)

## Step-by-Step Setup in Indus Cowork

1. Open [Sarvam Indus Cowork](https://indus.sarvam.ai) and go to **Connectors → Add Custom Connector**.
2. Enter Connector Name: `AkhadaAI Gym Coach`.
3. Paste MCP Server URL:
   ```text
   https://akhada.neptuneinfotech.in/mcp
   ```
4. Set Authentication to **No Sign-In / None** and save.
5. Verify the **4 MCP tools** load automatically (`tools/list`), or pair with the bundled skill at [cowork/akhada-coach/SKILL.md](../cowork/akhada-coach/SKILL.md).

## Exposed MCP Tools

| Tool Name | Description | Arguments |
|---|---|---|
| `get_workout_summary` | Returns logged gym sets, burned calories, active Document AI plan, and latest Dictate recovery score. | `limit` (optional int, `1–20`) |
| `get_overload_targets` | Calculates next-session PR targets (`+2.5kg` or `+2 reps`) across logged lifts. | `exercise` (optional string) |
| `get_meal_nutrition_status` | Compares scanned thali/snack macros against daily trainer plan targets. | `limit` (optional int, `1–10`) |
| `evaluate_fitness_excuse` | Scores a gym-skip or cheat-meal excuse via Sarvam Prism calibrated probabilities. | `dilemma` (required), `language_code` (default `hi-IN`) |

## Quick Curl Smoke Test

```bash
curl -s https://akhada.neptuneinfotech.in/mcp | jq .

curl -s -X POST https://akhada.neptuneinfotech.in/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | jq .
```
