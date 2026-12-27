from typing import Any

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from app.db import (
    compute_progressive_overload,
    list_dictation_journals,
    list_fitness_plans,
    list_meal_scans,
    list_workout_logs,
)
from app.services.sarvam_client import LANGUAGE_SPEAKER_MAP, SarvamService

router = APIRouter(tags=["Sarvam Cowork MCP"])

MCP_TOOLS = [
    {
        "name": "get_workout_summary",
        "description": "Fetch today's gym sets, estimated calories burned, active trainer plan, and recovery journal readiness from AkhadaAI.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "limit": {"type": "integer", "description": "Max recent sets to inspect (1-20)", "default": 10},
            },
        },
    },
    {
        "name": "get_overload_targets",
        "description": "Calculate progressive overload next-session PR targets (+2.5kg or +2 reps) for logged weighted gym exercises.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "exercise": {"type": "string", "description": "Optional exercise name (e.g. Bench Press, Squats)"},
            },
        },
    },
    {
        "name": "get_meal_nutrition_status",
        "description": "Inspect recent Indian thali / packaged label scans from Token Factory Vision against daily protein and calorie goals.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "limit": {"type": "integer", "description": "Max meal scans to return (1-10)", "default": 5},
            },
        },
    },
    {
        "name": "evaluate_fitness_excuse",
        "description": "Score a gym-skip or cheat-meal dilemma using Sarvam Prism calibrated discipline probabilities.",
        "inputSchema": {
            "type": "object",
            "required": ["dilemma"],
            "properties": {
                "dilemma": {"type": "string", "description": "The user's gym or diet excuse/dilemma"},
                "language_code": {"type": "string", "description": "BCP-47 Indian language code (e.g. hi-IN, gu-IN, od-IN)", "default": "hi-IN"},
            },
        },
    },
]


def get_sarvam() -> SarvamService:
    return SarvamService()


def _execute_mcp_tool(name: str, args: dict[str, Any], sarvam: SarvamService | None = None) -> dict[str, Any]:
    if name == "get_workout_summary":
        limit = max(1, min(20, int(args.get("limit") or 10)))
        logs = list_workout_logs(limit=limit)
        plans = list_fitness_plans(limit=1)
        journals = list_dictation_journals(limit=1)
        return {
            "total_sets": sum(int(x.get("sets") or 0) for x in logs),
            "total_calories_est": sum(int(x.get("calories_est") or 0) for x in logs),
            "recent_sets": [
                {
                    "exercise": x["exercise"],
                    "sets": x["sets"],
                    "reps": x["reps"],
                    "weight_kg": x["weight_kg"],
                    "language_code": x["language_code"],
                }
                for x in logs
            ],
            "active_plan": plans[0]["parsed"] if plans else None,
            "latest_recovery": journals[0] if journals else None,
        }

    if name == "get_overload_targets":
        exercise = str(args.get("exercise") or "").strip()
        if exercise:
            target = compute_progressive_overload(exercise)
            return {"targets": [target] if target else []}
        seen: set[str] = set()
        targets = []
        for row in list_workout_logs(limit=25):
            ex = row.get("exercise") or ""
            key = ex.lower()
            if ex and key not in seen and float(row.get("weight_kg") or 0) > 0:
                seen.add(key)
                t = compute_progressive_overload(ex)
                if t:
                    targets.append(t)
        return {"targets": targets}

    if name == "get_meal_nutrition_status":
        limit = max(1, min(10, int(args.get("limit") or 5)))
        scans = list_meal_scans(limit=limit)
        plans = list_fitness_plans(limit=1)
        target_protein = plans[0]["parsed"].get("daily_protein_g") if plans else None
        target_calories = plans[0]["parsed"].get("daily_calories") if plans else None
        return {
            "scanned_calories_total": sum(int(s.get("calories_est") or 0) for s in scans),
            "scanned_protein_g_total": round(sum(float(s.get("protein_g") or 0) for s in scans), 1),
            "plan_daily_protein_g": target_protein,
            "plan_daily_calories": target_calories,
            "recent_scans": [
                {
                    "dish_name": s["dish_name"],
                    "calories_est": s["calories_est"],
                    "protein_g": s["protein_g"],
                    "health_verdict": s["health_verdict"],
                    "indian_swap": s["indian_swap"],
                }
                for s in scans
            ],
        }

    if name == "evaluate_fitness_excuse":
        dilemma = str(args.get("dilemma") or "").strip()
        if len(dilemma) < 4:
            raise ValueError("Please provide a dilemma of at least 4 characters.")
        lang = str(args.get("language_code") or "hi-IN")
        if lang not in LANGUAGE_SPEAKER_MAP:
            lang = "hi-IN"
        svc = sarvam or get_sarvam()
        return svc.judge_excuse(dilemma=dilemma[:300], language_code=lang)

    raise KeyError(f"Unknown MCP tool: {name}")


@router.get("/mcp")
@router.get("/api/mcp")
def mcp_discovery():
    """Public discovery endpoint for Sarvam Indus Cowork custom MCP connector."""
    return {
        "name": "akhada-ai-cowork-mcp",
        "version": "1.0.0",
        "protocol": "mcp-jsonrpc-2.0",
        "authentication": "none",
        "tools": [t["name"] for t in MCP_TOOLS],
    }


@router.post("/mcp")
@router.post("/api/mcp")
async def mcp_jsonrpc(request: Request, sarvam: SarvamService = Depends(get_sarvam)):
    """Stateless JSON-RPC 2.0 MCP server compatible with Sarvam Indus Cowork."""
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse(
            status_code=400,
            content={"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}},
        )

    rpc_id = payload.get("id")
    method = payload.get("method", "")
    params = payload.get("params") or {}

    if method == "initialize":
        proto = params.get("protocolVersion") or "2024-11-05"
        return {
            "jsonrpc": "2.0",
            "id": rpc_id,
            "result": {
                "protocolVersion": proto,
                "capabilities": {"tools": {"listChanged": False}},
                "serverInfo": {"name": "akhada-ai-coach", "version": "0.4.0"},
            },
        }

    if method in {"notifications/initialized", "notifications/cancelled"}:
        return JSONResponse(status_code=202, content={"ok": True})

    if method == "ping":
        return {"jsonrpc": "2.0", "id": rpc_id, "result": {}}

    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": rpc_id, "result": {"tools": MCP_TOOLS}}

    if method == "tools/call":
        tool_name = params.get("name", "")
        tool_args = params.get("arguments") or {}
        try:
            data = _execute_mcp_tool(tool_name, tool_args, sarvam=sarvam)
            import json
            return {
                "jsonrpc": "2.0",
                "id": rpc_id,
                "result": {
                    "content": [{"type": "text", "text": json.dumps(data, ensure_ascii=False)}],
                    "structuredContent": data,
                    "isError": False,
                },
            }
        except KeyError as exc:
            return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": -32601, "message": str(exc)}}
        except ValueError as exc:
            return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": -32602, "message": str(exc)}}

    return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}
