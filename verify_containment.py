#!/usr/bin/env python3
"""Forensic constant validation for the Sovereign Stack workflow.

Honest scope: this validates what is actually in the repository --
every root JSON manifest parses, a SHA-256 fingerprint is computed
for each, and the Containment Reflexion Audit (CRA) kernel equations
hold (Coin Possession Cascade: D=0 iff credit == origin, else D=1;
Echo Solvency S = 1/(D+1)). The --constant value is recorded as a
corpus assertion from the workflow; it is checked for exact match
against the expected value, not treated as independently verified.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

EXPECTED_CONSTANT = "4.326238"


def systemic_debt(origin: str, credit: str) -> int:
    return 0 if credit == origin else 1


def echo_solvency(debt: int) -> float:
    return 1.0 / (debt + 1)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--constant", required=True)
    args = parser.parse_args()

    if args.constant != EXPECTED_CONSTANT:
        print(f"FAIL: constant {args.constant!r} != expected {EXPECTED_CONSTANT!r}")
        return 1

    # CRA kernel equations
    assert systemic_debt("origin", "origin") == 0
    assert systemic_debt("origin", "other") == 1
    assert echo_solvency(0) == 1.0
    assert echo_solvency(1) == 0.5

    root = Path(__file__).resolve().parent
    manifests = sorted(root.glob("*.json"))
    if not manifests:
        print("FAIL: no root JSON manifests found")
        return 1
    for path in manifests:
        data = path.read_bytes()
        try:
            json.loads(data)
        except json.JSONDecodeError as exc:
            print(f"FAIL: {path.name} does not parse: {exc}")
            return 1
        digest = hashlib.sha256(data).hexdigest()
        print(f"OK {path.name} sha256={digest}")

    print(
        f"PASS: constant {args.constant} recorded, CRA kernel holds, "
        f"{len(manifests)} manifests parse and fingerprint"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
