"""Persistent scenario management API for SmartCrop.

A scenario stores the user's seven input measurements and the prediction snapshot
at the time it was created, so later model changes do not rewrite history.
"""
from __future__ import annotations
import json
import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Optional
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

router = APIRouter(prefix="/scenarios", tags=["Scenario Management"])
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.getenv("SMARTCROP_DB_PATH") or os.path.join(BASE_DIR, "data", "smartcrop_history.db")

class ScenarioCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    notes: Optional[str] = Field(default=None, max_length=1000)
    inputs: dict[str, float]
    prediction: dict[str, Any]

class ScenarioOut(BaseModel):
    id: str
    name: str
    notes: Optional[str] = None
    inputs: dict[str, float]
    prediction: dict[str, Any]
    created_at: str

class ScenarioCompare(BaseModel):
    scenario_ids: list[str] = Field(min_length=2, max_length=5)


def connect():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("""CREATE TABLE IF NOT EXISTS scenarios (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, notes TEXT,
        inputs_json TEXT NOT NULL, prediction_json TEXT NOT NULL,
        created_at TEXT NOT NULL
    )""")
    conn.commit()
    return conn


def row_to_dict(row):
    return {
        "id": row["id"], "name": row["name"], "notes": row["notes"],
        "inputs": json.loads(row["inputs_json"]),
        "prediction": json.loads(row["prediction_json"]),
        "created_at": row["created_at"],
    }

@router.post("", response_model=ScenarioOut, status_code=201)
def create_scenario(data: ScenarioCreate):
    required = {"N", "P", "K", "temperature", "humidity", "ph", "rainfall"}
    if set(data.inputs) != required:
        raise HTTPException(422, detail=f"inputs must contain exactly: {', '.join(sorted(required))}")
    scenario_id = str(uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    with connect() as conn:
        conn.execute(
            "INSERT INTO scenarios VALUES (?, ?, ?, ?, ?, ?)",
            (scenario_id, data.name.strip(), data.notes, json.dumps(data.inputs),
             json.dumps(data.prediction), created_at),
        )
        row = conn.execute("SELECT * FROM scenarios WHERE id=?", (scenario_id,)).fetchone()
    return row_to_dict(row)

@router.get("", response_model=list[ScenarioOut])
def list_scenarios(limit: int = Query(default=100, ge=1, le=500), offset: int = Query(default=0, ge=0)):
    with connect() as conn:
        rows = conn.execute("SELECT * FROM scenarios ORDER BY created_at DESC LIMIT ? OFFSET ?", (limit, offset)).fetchall()
    return [row_to_dict(row) for row in rows]

@router.get("/{scenario_id}", response_model=ScenarioOut)
def get_scenario(scenario_id: str):
    with connect() as conn:
        row = conn.execute("SELECT * FROM scenarios WHERE id=?", (scenario_id,)).fetchone()
    if row is None:
        raise HTTPException(404, detail="Scenario not found")
    return row_to_dict(row)

@router.delete("/{scenario_id}")
def delete_scenario(scenario_id: str):
    with connect() as conn:
        cursor = conn.execute("DELETE FROM scenarios WHERE id=?", (scenario_id,))
        deleted = cursor.rowcount
    if not deleted:
        raise HTTPException(404, detail="Scenario not found")
    return {"deleted": True, "id": scenario_id}

@router.post("/compare")
def compare_scenarios(data: ScenarioCompare):
    if len(set(data.scenario_ids)) != len(data.scenario_ids):
        raise HTTPException(422, detail="Scenario IDs must be unique")
    placeholders = ",".join("?" for _ in data.scenario_ids)
    with connect() as conn:
        rows = conn.execute(f"SELECT * FROM scenarios WHERE id IN ({placeholders})", data.scenario_ids).fetchall()
    found = {row["id"]: row_to_dict(row) for row in rows}
    missing = [sid for sid in data.scenario_ids if sid not in found]
    if missing:
        raise HTTPException(404, detail={"message": "Some scenarios were not found", "missing_ids": missing})
    # Preserve the order selected by the user.
    selected = [found[sid] for sid in data.scenario_ids]
    return {
        "scenarios": selected,
        "comparison": [
            {"id": s["id"], "name": s["name"],
             "predicted_crop": s["prediction"].get("predicted_crop"),
             "top_probabilities": s["prediction"].get("top_probabilities", []),
             "inputs": s["inputs"], "created_at": s["created_at"]}
            for s in selected
        ],
    }
