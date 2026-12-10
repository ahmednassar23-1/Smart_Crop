"""Persistent log of every crop recommendation inference."""
import os, json, sqlite3
from datetime import datetime, timezone
from uuid import uuid4
from fastapi import APIRouter, Query

router=APIRouter(prefix="/history",tags=["Prediction History"])
BASE_DIR=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH=os.getenv("SMARTCROP_DB_PATH") or os.path.join(BASE_DIR,"data","smartcrop_history.db")

def connect():
    os.makedirs(os.path.dirname(DB_PATH),exist_ok=True)
    c=sqlite3.connect(DB_PATH); c.row_factory=sqlite3.Row
    c.execute("CREATE TABLE IF NOT EXISTS prediction_history (id TEXT PRIMARY KEY, inputs_json TEXT NOT NULL, prediction_json TEXT NOT NULL, created_at TEXT NOT NULL)")
    c.commit(); return c

def record_prediction(inputs,prediction):
    with connect() as c:
        c.execute("INSERT INTO prediction_history VALUES (?,?,?,?)",(str(uuid4()),json.dumps(inputs),json.dumps(prediction),datetime.now(timezone.utc).isoformat()))

@router.get("")
def list_history(limit:int=Query(100,ge=1,le=500),offset:int=Query(0,ge=0)):
    with connect() as c: rows=c.execute("SELECT * FROM prediction_history ORDER BY created_at DESC LIMIT ? OFFSET ?",(limit,offset)).fetchall()
    return [{"id":r["id"],"inputs":json.loads(r["inputs_json"]),"prediction":json.loads(r["prediction_json"]),"created_at":r["created_at"]} for r in rows]

@router.delete("")
def clear_history():
    with connect() as c: c.execute("DELETE FROM prediction_history")
    return {"cleared":True}
