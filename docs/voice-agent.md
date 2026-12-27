# AkhadaAI Voice Agents — Sarvam Samvaad + Spokiva Core

AkhadaAI powers real-time bilateral voice accountability in **two ways**:

1. **Outbound PSTN Wake-Up Calls (`Spokiva Voice AI` Core):** NeptuneInfotech's production telephony engine (`api.spokiva.in`) places genuine cellular calls from `+918031337007`, orchestrated on **Sarvam 105B Conversations + Saaras v4 + Bulbul v4 Flash** across **11 Indian languages**.
2. **Sub-50ms Voice Agent Tool Webhook (`Sarvam Samvaad`):** Exposes low-latency SQLite tool endpoints at `/api/samvaad/config` and `/api/samvaad/tool` so a live **Sarvam Voice Agent (`Samvaad`)** can read/write sets, next PR targets, and daily macros mid-call.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/samvaad/config` | Returns supported actions, all 11 supported BCP-47 languages, and Spokiva core status. |
| `POST` | `/api/samvaad/tool` | Sub-50ms webhook called mid-conversation by Samvaad / Spokiva voice agents. |

## Supported Tool Actions (`POST /api/samvaad/tool`)

- **`log_workout_set`** — Persists a spoken exercise (`exercise`, `sets`, `reps`, `weight_kg`, `language_code`) into SQLite and returns `spoken_reply` + progressive overload `next_target`.
- **`get_next_target`** — Queries progressive overload history for `exercise` (or latest lift) and returns natural spoken target cue.
- **`check_plan_macros`** — Compares scanned Token Factory Vision meals (`logged_protein_g`, `logged_calories`) against the active Document AI plan (`target_protein_g`, `target_calories`).

## Verification Example

```bash
curl -s https://akhada.neptuneinfotech.in/api/samvaad/config | jq .

curl -s -X POST https://akhada.neptuneinfotech.in/api/samvaad/tool \
  -H "Content-Type: application/json" \
  -d '{"action":"get_next_target","exercise":"Bench Press"}' | jq .
```
