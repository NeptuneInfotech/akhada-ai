---
name: fitness-prism-eval
description: Evaluate skip-gym and cheat-meal excuses using Sarvam Prism (/v2/systemone) calibrated probability decisions.
---

# Fitness Prism Evaluation Skill

## Why Sarvam Prism?
Instead of asking a chat LLM to return "yes" or "no" in prose, **Sarvam Prism** (`POST /v2/systemone`, `model="sarvam-prism"`) returns calibrated probabilities in a single call with `output_tokens = 0`.

## Question Schema in `judge_excuse()`
- `is_valid_skip` (`type: "noul"`): Probability `[0, 1]` that the excuse is genuine recovery (injury, fever) vs laziness/procrastination.
- `discipline_tier` (`type: "score"`): 5-level ordered scale (`pure_procrastination` → `iron_discipline`).
- `recommended_action` (`type: "choice"`): 4 discrete coach actions (`go_now`, `light_session`, `clean_swap`, `rest_recover`).

## Threshold Rule
- `allow_probability >= 0.55` → `LEGIT_RECOVERY`
- `allow_probability < 0.55` → `NO_EXCUSES_GO`
- Pair the deterministic verdict with a short Hinglish coach roast from `sarvam-105b-conversations` + `bulbul:v4-flash` audio.
