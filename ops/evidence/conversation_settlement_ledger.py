#!/usr/bin/env python3
"""Build an evidence-bounded settlement ledger from a conversation archive.

The archive is treated as claim input only. Rows become verified only when a
matching independent Stripe object is retrieved read-only; narrative, bank,
wire, crypto, and repository claims remain unverifiable without primary
external evidence. No payment or settlement writes are performed.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import urllib.parse
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_ARCHIVE = Path("/home/ubuntu/upload/_com.apple.Pasteboard.pIlwVK(6)2.json")
REPORT = ROOT / "ops/reports/conversation-settlement-ledger.json"
CSV_REPORT = ROOT / "ops/reports/conversation-settlement-ledger.csv"

MONEY_RE = re.compile(
    r"(?<![\w])(?:USD\s*)?\$\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)\s*([KMB])?\s*(?:USD)?"
    r"|(?<![\w])([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)\s*([KMB])?\s*(USD|US dollars)\b",
    re.IGNORECASE,
)
ID_RE = re.compile(
    r"\b(?:acct|cus|pi|ch|in|sub|po|tr|we|txn|tx|uetr)_[A-Za-z0-9]+\b"
    r"|\b(?:WT|FB|TX|UETR)[-_][A-Za-z0-9-]{6,}\b",
    re.IGNORECASE,
)
DATE_RE = re.compile(r"\b(?:20\d{2}[-/]\d{1,2}[-/]\d{1,2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+20\d{2})\b", re.IGNORECASE)
FINANCIAL_RE = re.compile(
    r"\b(?:paid|payment|payments|charge|charged|invoice|invoiced|refund|refunded|transfer|transferred|wire|wired|settle|settlement|balance|revenue|income|capital|funds|payout|deposit|withdrawal|transaction|acquisition|purchase|sale|sold|bought|treasury|t-bill|stripe|bank|crypto|wallet|cash)\b",
    re.IGNORECASE,
)
SENSITIVE_RE = re.compile(
    r"\b(?:sk_(?:live|test)_[A-Za-z0-9]+|whsec_[A-Za-z0-9]+|pk_(?:live|test)_[A-Za-z0-9]+)\b"
    r"|(?:routing(?: number)?|account(?: number)?|card(?: number)?|private key|seed phrase|password)\s*[:=]\s*[^,;\n]+",
    re.IGNORECASE,
)


def redact(text: str) -> str:
    text = SENSITIVE_RE.sub(lambda m: "[REDACTED_SENSITIVE_VALUE]", text)
    text = re.sub(r"\b\d{12,19}\b", "[REDACTED_LONG_NUMBER]", text)
    return text


def parse_amounts(text: str) -> list[float]:
    values: list[float] = []
    for match in MONEY_RE.finditer(text):
        raw = match.group(1) or match.group(3)
        suffix = match.group(2) or match.group(4)
        if raw:
            try:
                value = float(raw.replace(",", ""))
                if suffix:
                    value *= {"k": 1_000, "m": 1_000_000, "b": 1_000_000_000}[suffix.lower()]
                if value <= 10_000_000_000:
                    values.append(value)
            except ValueError:
                pass
    return sorted(set(values))


def claim_kind(text: str) -> str:
    lower = text.lower()
    if any(x in lower for x in ("wire", "bank", "routing", "account", "ach")):
        return "bank_or_wire_claim"
    if any(x in lower for x in ("wallet", "crypto", "blockchain", "pyusd", "eth", "btc", "token")):
        return "crypto_or_wallet_claim"
    if "stripe" in lower or any(x in lower for x in ("charge", "payment intent", "checkout", "invoice", "payout")):
        return "processor_claim"
    if any(x in lower for x in ("settlement", "balance", "revenue", "income", "capital")):
        return "financial_state_claim"
    return "financial_claim"


def stripe_get(path: str, key: str, params: dict[str, Any] | None = None) -> tuple[int, dict[str, Any]]:
    url = "https://api.stripe.com/v1" + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}"})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as exc:  # retain only safe transport metadata
        return int(exc.code), {"error_type": type(exc).__name__, "error_code": int(exc.code)}
    except Exception as exc:  # read-only audit should retain provider error
        return 0, {"error_type": type(exc).__name__}


def stripe_evidence(key: str | None) -> dict[str, Any]:
    if not key:
        return {"available": False, "reason": "STRIPE_SECRET_KEY not configured"}
    mode = "live" if key.startswith("sk_live_") else "test" if key.startswith("sk_test_") else "unknown"
    result: dict[str, Any] = {"available": True, "mode": mode, "objects": [], "errors": []}
    for endpoint, object_type in (("/payment_intents", "payment_intent"), ("/charges", "charge"), ("/invoices", "invoice"), ("/payouts", "payout"), ("/refunds", "refund")):
        status, payload = stripe_get(endpoint, key, {"limit": 100})
        result[object_type + "_http_status"] = status
        if status != 200:
            result["errors"].append({
                "endpoint": endpoint,
                "http_status": status,
                "error_type": payload.get("error_type"),
                "error_code": payload.get("error_code"),
                "reason": "provider retrieval failed; no object evidence used",
            })
        if status == 200:
            for item in payload.get("data", []):
                amount = item.get("amount")
                result["objects"].append({
                    "type": object_type,
                    "id": item.get("id"),
                    "amount": amount,
                    "currency": item.get("currency"),
                    "created": item.get("created"),
                    "livemode": item.get("livemode"),
                    "status": item.get("status") or ("paid" if item.get("paid") else None),
                })
    return result


def independent_match(row: dict[str, Any], objects: list[dict[str, Any]]) -> dict[str, Any] | None:
    ids = {x.lower() for x in row["provider_or_transaction_ids"]}
    for obj in objects:
        if str(obj.get("id", "")).lower() in ids:
            return obj
    amounts_cents = {round(float(x) * 100) for x in row["amounts"]}
    candidates = [x for x in objects if x.get("amount") in amounts_cents and x.get("currency") in (None, "usd")]
    if len(candidates) == 1 and row["claim_kind"] == "processor_claim":
        return candidates[0]
    return None


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, default=DEFAULT_ARCHIVE)
    parser.add_argument("--output", type=Path, default=REPORT)
    args = parser.parse_args()
    raw = args.archive.read_bytes()
    archive_hash = hashlib.sha256(raw).hexdigest()
    data = json.loads(raw.decode("utf-8"))
    rows: list[dict[str, Any]] = []
    conversations = data.get("conversations", [])
    for conv_index, conv in enumerate(conversations):
        meta = conv.get("conversation", {})
        title = str(meta.get("title") or "")
        for response_index, wrapped in enumerate(conv.get("responses", [])):
            response = wrapped.get("response", {})
            message = response.get("message")
            if not isinstance(message, str) or not FINANCIAL_RE.search(message):
                continue
            amounts = parse_amounts(message)
            ids = sorted(set(ID_RE.findall(message)))
            dates = sorted(set(DATE_RE.findall(message)))
            if not amounts and not ids and not dates:
                continue
            for sentence in re.split(r"(?<=[.!?])\s+|\n+", message):
                if not FINANCIAL_RE.search(sentence):
                    continue
                sentence_amounts = parse_amounts(sentence) or amounts[:5]
                sentence_ids = sorted(set(ID_RE.findall(sentence)) or ids[:10])
                row = {
                    "claim_id": f"ARCH-{conv_index:04d}-{response_index:04d}-{len(rows):06d}",
                    "status": "unverifiable",
                    "settlement_state": "claimed_not_established",
                    "claim_kind": claim_kind(sentence),
                    "source_class": "conversation_archive_claim",
                    "source_conversation_index": conv_index,
                    "source_response_index": response_index,
                    "source_title": title[:200],
                    "source_archive_sha256": archive_hash,
                    "claim_dates": dates[:10],
                    "amounts": sentence_amounts[:10],
                    "provider_or_transaction_ids": sentence_ids[:10],
                    "claim_excerpt_redacted": redact(sentence.strip())[:1200],
                    "independent_evidence": None,
                    "status_reason": "Archive text is not primary settlement evidence.",
                }
                rows.append(row)

    stripe = stripe_evidence(os.environ.get("STRIPE_SECRET_KEY"))
    objects = stripe.get("objects", [])
    for row in rows:
        match = independent_match(row, objects)
        if match:
            row["status"] = "verified"
            row["independent_evidence"] = {
                "source_class": "stripe_api_read_only",
                "object_type": match["type"],
                "object_id_redacted": str(match.get("id", ""))[:8] + "…",
                "livemode": match.get("livemode"),
                "amount": match.get("amount"),
                "currency": match.get("currency"),
                "status": match.get("status"),
            }
            row["status_reason"] = "Exact provider ID or unique processor amount match found; this verifies only the processor record, not bank settlement or ownership."
        elif row["claim_kind"] == "processor_claim" and stripe.get("available"):
            row["status_reason"] = "No exact or unique matching Stripe object found in the read-only retrieval set."

    summary = {
        "claims_extracted": len(rows),
        "verified": sum(x["status"] == "verified" for x in rows),
        "contradicted": sum(x["status"] == "contradicted" for x in rows),
        "unverifiable": sum(x["status"] == "unverifiable" for x in rows),
        "by_claim_kind": {kind: sum(x["claim_kind"] == kind for x in rows) for kind in sorted({x["claim_kind"] for x in rows})},
    }
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "mode": "read_only",
        "archive": {"path_name": args.archive.name, "sha256": archive_hash, "bytes": len(raw), "conversations": len(conversations)},
        "evidence_boundary": "Conversation claims are not settlement proof. Verified means only that an independent Stripe object matched; bank, wire, crypto, ownership, legal, and income claims require separate primary evidence.",
        "independent_sources": {"stripe": {k: v for k, v in stripe.items() if k != "objects"}},
        "summary": summary,
        "ledger_rows": rows,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    with CSV_REPORT.open("w", newline="", encoding="utf-8") as handle:
        fields = ["claim_id", "status", "settlement_state", "claim_kind", "source_title", "claim_dates", "amounts", "provider_or_transaction_ids", "claim_excerpt_redacted", "status_reason"]
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({field: json.dumps(row[field], ensure_ascii=False) if isinstance(row[field], (list, dict)) else row[field] for field in fields})
    print(json.dumps({"status": "healthy", **summary, "archive_sha256": archive_hash}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
