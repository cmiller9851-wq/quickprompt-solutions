#!/usr/bin/env python3
"""Index root JSON manifests without treating their claims as verified evidence."""
from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPORT = ROOT / "ops" / "reports" / "manifest-inventory.json"
REVIEW_KEYS = {
    "authorized_capital",
    "total_valuation",
    "authority",
    "legal_framework",
    "fraud_filters",
    "inflow_policy",
    "master_treasury_id",
    "sovereign_standing_id",
}


def main() -> int:
    manifests = []
    for path in sorted(ROOT.glob("*.json")):
        raw = path.read_bytes()
        entry = {
            "file": path.name,
            "sha256": hashlib.sha256(raw).hexdigest(),
            "bytes": len(raw),
            "source_class": "repository_manifest",
            "parse_status": "valid",
            "review_required": False,
            "review_reasons": [],
        }
        try:
            value = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            entry["parse_status"] = "invalid"
            entry["review_required"] = True
            entry["review_reasons"] = [f"invalid_json:{type(exc).__name__}"]
        else:
            if isinstance(value, dict):
                keys = sorted(str(key) for key in value)
                entry["top_level_keys"] = keys
                flagged = sorted(REVIEW_KEYS.intersection(keys))
                if flagged:
                    entry["review_required"] = True
                    entry["review_reasons"] = [
                        "contains_unverified_claim_fields:" + ",".join(flagged)
                    ]
            else:
                entry["top_level_type"] = type(value).__name__
        manifests.append(entry)

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "mode": "read_only",
        "scope": "root_json_manifests",
        "evidence_boundary": "Repository manifests are indexed metadata, not proof of ownership, authority, balances, settlement, or income.",
        "summary": {
            "files": len(manifests),
            "valid": sum(item["parse_status"] == "valid" for item in manifests),
            "invalid": sum(item["parse_status"] != "valid" for item in manifests),
            "review_required": sum(bool(item["review_required"]) for item in manifests),
        },
        "manifests": manifests,
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "healthy", **report["summary"]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
