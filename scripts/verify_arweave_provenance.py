#!/usr/bin/env python3
"""Read-only, fail-closed Arweave provenance check.

Fetches the transaction data for ARWEAVE_TXID from a public Arweave gateway
(with fallback gateways), records the HTTP status, content type, byte count
and SHA-256 of the returned bytes, and compares the SHA-256 with the
expected value stored in a repository manifest. The payload is written only
to a temporary file for hashing; it is never executed, rendered, or published.

Exit codes (non-zero = fail closed):
  0  matched
  2  expected hash not configured
  3  unavailable (no gateway returned HTTP 200 with data)
  4  mismatch
  5  manifest missing or invalid
"""
import hashlib
import json
import os
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

TXID = os.environ.get("ARWEAVE_TXID", "1gpiv-UhLFvomsFzE2n6NOuBShRiZZ_X9dinzYLHlEc")
MANIFEST = Path(os.environ.get("ARWEAVE_PROVENANCE_MANIFEST", "config/arweave_provenance.json"))
GATEWAYS = [
    g.strip().rstrip("/")
    for g in os.environ.get(
        "ARWEAVE_GATEWAYS", "https://arweave.net,https://ar-io.dev,https://g8way.io"
    ).split(",")
    if g.strip()
]
TIMEOUT = float(os.environ.get("ARWEAVE_TIMEOUT_SECONDS", "30"))
MAX_BYTES = 50 * 1024 * 1024


def fail(code: int, result: str, message: str) -> None:
    print(f"PROVENANCE_RESULT: {result}")
    print(f"::error::{message}")
    sys.exit(code)


def fetch(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "qps-provenance-check/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            status = resp.status
            ctype = resp.headers.get("Content-Type", "")
            body = resp.read(MAX_BYTES + 1)
            return status, ctype, body, None
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Content-Type", "") if e.headers else "", b"", f"HTTP {e.code}"
    except Exception as e:  # DNS, TLS, timeout, connection errors
        return None, "", b"", f"{type(e).__name__}: {e}"


def main() -> None:
    print(f"PROVENANCE_TXID: {TXID}")
    print(f"PROVENANCE_MANIFEST: {MANIFEST}")

    # 1. Load the expected hash from the repository manifest (never from the gateway).
    if not MANIFEST.is_file():
        fail(5, "unavailable", f"Provenance manifest not found at {MANIFEST}.")
    try:
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception as e:
        fail(5, "unavailable", f"Provenance manifest {MANIFEST} is not valid JSON: {e}")
    entry = (manifest.get("transactions") or {}).get(TXID)
    if entry is None:
        fail(2, "expected_hash_not_configured",
             f"Expected hash not configured: {MANIFEST} has no entry for TXID {TXID}.")
    expected = str(entry.get("expected_sha256") or "").strip().lower()

    # 2. Fetch the data (read-only GET) from the first gateway that returns HTTP 200.
    observed = None
    for gw in GATEWAYS:
        url = f"{gw}/{TXID}"
        status, ctype, body, err = fetch(url)
        print(f"GATEWAY: {url} HTTP_STATUS: {status if status is not None else 'none'} "
              f"CONTENT_TYPE: {ctype or 'none'} BYTES: {len(body)}"
              + (f" ERROR: {err}" if err else ""))
        if status == 200 and body and len(body) <= MAX_BYTES:
            with tempfile.NamedTemporaryFile(delete=False) as tmp:
                tmp.write(body)
                tmp_path = tmp.name
            digest = hashlib.sha256(Path(tmp_path).read_bytes()).hexdigest()
            os.unlink(tmp_path)
            observed = {"gateway": url, "status": status, "content_type": ctype,
                        "bytes": len(body), "sha256": digest}
            break

    if observed is None:
        fail(3, "unavailable", f"Arweave data for {TXID} unavailable from all gateways: {', '.join(GATEWAYS)}.")

    print(f"OBSERVED_GATEWAY: {observed['gateway']}")
    print(f"OBSERVED_HTTP_STATUS: {observed['status']}")
    print(f"OBSERVED_CONTENT_TYPE: {observed['content_type'] or 'none'}")
    print(f"OBSERVED_BYTES: {observed['bytes']}")
    print(f"OBSERVED_SHA256: {observed['sha256']}")

    # 3. Compare against the configured expected hash; fail closed when absent.
    if not expected:
        fail(2, "expected_hash_not_configured",
             f"Expected hash not configured for {TXID} in {MANIFEST} "
             f"(expected_sha256 is empty). Observed SHA-256 {observed['sha256']} is logged "
             "for review only and is not treated as the expected value.")
    if len(expected) != 64 or any(c not in "0123456789abcdef" for c in expected):
        fail(5, "unavailable", f"expected_sha256 for {TXID} in {MANIFEST} is not a 64-character hex SHA-256.")
    print(f"EXPECTED_SHA256: {expected}")
    if observed["sha256"] != expected:
        fail(4, "mismatch", f"SHA-256 mismatch for {TXID}: observed {observed['sha256']}, expected {expected}.")
    print("PROVENANCE_RESULT: matched")


if __name__ == "__main__":
    main()
