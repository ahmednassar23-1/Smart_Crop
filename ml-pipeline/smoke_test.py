"""SmartCrop FastAPI smoke test.

Run the backend first, then execute:
    python smoke_test.py
Optionally set SMARTCROP_API_URL (default: http://127.0.0.1:8000).
"""
from __future__ import annotations

import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE = os.getenv("SMARTCROP_API_URL", "http://127.0.0.1:8000").rstrip("/")


def request(path: str, method: str = "GET", payload: dict | None = None):
    data = None
    headers = {"Accept": "application/json"}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    with urlopen(req, timeout=20) as response:
        body = response.read().decode("utf-8")
        return response.status, json.loads(body) if body else None


def main() -> int:
    payload = {
        "N": 90,
        "P": 42,
        "K": 43,
        "temperature": 20.8,
        "humidity": 82.0,
        "ph": 6.5,
        "rainfall": 202.9,
    }
    checks = [
        ("/health", "GET", None),
        ("/predict", "POST", payload),
        ("/explain", "POST", payload),
        ("/disease/status", "GET", None),
        ("/training/status", "GET", None),
        ("/dashboard/summary", "GET", None),
        ("/scenarios", "GET", None),
    ]
    failed = False
    for path, method, body in checks:
        try:
            status, data = request(path, method, body)
            print(f"PASS {method} {path} -> {status}")
            if path == "/health" and not data.get("model_loaded"):
                print("FAIL /health reports model_loaded=False")
                failed = True
            if path == "/predict" and "predicted_crop" not in data:
                print("FAIL /predict response has no predicted_crop")
                failed = True
            if path == "/explain" and "feature_contributions" not in data:
                print("FAIL /explain response has no feature_contributions")
                failed = True
        except HTTPError as exc:
            print(f"FAIL {method} {path} -> HTTP {exc.code}: {exc.read().decode('utf-8', errors='replace')}")
            failed = True
        except URLError as exc:
            print(f"BLOCKED {method} {path} -> backend unavailable: {exc.reason}")
            failed = True
        except Exception as exc:  # pragma: no cover
            print(f"FAIL {method} {path} -> {exc}")
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
