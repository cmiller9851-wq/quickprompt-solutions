#!/usr/bin/env python3
"""Sovereign Stack V4 deploy receipt.

Honest scope: fingerprints the repository manifests that the Forensic
Integrity Audit validated and emits a deterministic SHA-256 receipt.
It performs no upload, no settlement, and no external call; those steps
are separate workflow steps with their own proof. Secret environment
variables are reported by name and presence only, never by value.
Fails closed if no root JSON manifests exist or any fails to parse.
"""
import hashlib
import json
import os
import sys
from pathlib import Path


def main() -> int:
    root = Path(__file__).resolve().parent
    manifests = sorted(root.glob("*.json"))
    if not manifests:
        print("FAIL: no root JSON manifests found")
        return 1
    entries = []
    for path in manifests:
        data = path.read_bytes()
        try:
            json.loads(data)
        except json.JSONDecodeError as exc:
            print(f"FAIL: {path.name} does not parse: {exc}")
            return 1
        entries.append(f"{path.name}:{hashlib.sha256(data).hexdigest()}")
    receipt = hashlib.sha256("\n".join(entries).encode()).hexdigest()
    print(f"manifests={len(entries)}")
    print(f"receipt_sha256={receipt}")
    for name in ("APEX_NODE", "WORMHOLE_KEY"):
        print(f"{name}_configured={str(bool(os.environ.get(name))).lower()}")
    print("PASS: deploy receipt computed; no upload or settlement claimed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
