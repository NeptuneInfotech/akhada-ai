---
name: akhada-coach
description: Morning AkhadaAI gym accountability, progressive overload, nutrition macro check, and Sarvam Prism excuse audit via AkhadaAI MCP connector.
---

# AkhadaAI Morning & Gym Briefing (Indus Cowork Skill)

Use the connected **AkhadaAI MCP server** (`https://akhada.neptuneinfotech.in/mcp`) to run a concise bilingual gym readiness briefing for the user.

## Workflow

1. **Pull Today's Workout & Recovery Baseline**
   - Call `get_workout_summary` (`limit: 10`).
   - Summarize total sets logged, estimated calories burned, active trainer plan targets, and the latest **Sarvam Dictate** recovery readiness score (`1-10`).

2. **Compute Next-Session Progressive Overload Targets**
   - Call `get_overload_targets`.
   - List each weighted compound/isolation lift with the current benchmark (`sets × reps @ weight_kg`) and the calculated next PR target (`+2.5kg` or `+2 reps`).

3. **Audit Nutrition & Protein Gap**
   - Call `get_meal_nutrition_status` (`limit: 5`).
   - Compare scanned protein/calories (from **Token Factory Vision**) against the active trainer plan targets (`plan_daily_protein_g`, `plan_daily_calories`) and highlight any hidden oil/sugar flags or Indian swaps.

4. **Challenge Any Skip Excuse with Sarvam Prism**
   - If the user expresses hesitation, fatigue, rain, or a cheat-meal excuse, call `evaluate_fitness_excuse` with `dilemma` and their preferred Indian `language_code` (`hi-IN`, `gu-IN`, `mr-IN`, `ta-IN`, `te-IN`, `kn-IN`, `ml-IN`, `bn-IN`, `pa-IN`, `od-IN`, `en-IN`).
   - Deliver the calibrated verdict (`NO_EXCUSES_GO` vs `LEGIT_RECOVERY`) and crisp coach roast.
