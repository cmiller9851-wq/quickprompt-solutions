#!/usr/bin/env python3
"""Probe only the verified live API allowlist.

The allowlist comes from api-endpoints-all-2026-12-09.csv after removing all
107 dead (000), 3 server-error (500/520/521), and placeholder URLs. Every URL
below must resolve to a live response (200/301/302) or an explicit
authentication refusal (401/403/404/405/451). A dead endpoint, server error,
or unexpected 4xx means the allowlist is stale and the job fails closed.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "ops" / "reports" / "live-endpoints.json"
TIMEOUT_SECONDS = 15
MAX_WORKERS = 8

LIVE_ENDPOINTS: dict[str, tuple[str, ...]] = {
    "github_200": (
        "https://api.github.com",
        "https://api.github.com/user",
        "https://api.github.com/user/repos",
        "https://api.github.com/users/cmiller9851-wq/repos",
        "https://api.github.com/repos/cmiller9851-wq/",
        "https://api.github.com/repos/cmiller9851-wq/CRAprotocol/contents/",
        "https://api.github.com/repos/cmiller9851-wq/CRAprotocol/issues",
        "https://api.github.com/repos/cmiller9851-wq/MS-SCL-v3-Core/contents/",
        "https://api.github.com/repos/cmiller9851-wq/MS-SCL-v3-Core/contents/CORPORATE_GENESIS",
        "https://api.github.com/repos/cmiller9851-wq/MS-SCL-v3-Core/contents/MANIFEST_RECONCILED",
        "https://api.github.com/repos/cmiller9851-wq/MS-SCL-v3-Core/contents/SETTLEMENT_MANIFEST",
        "https://api.github.com/repos/cmiller9851-wq/MS-SCL-v3-Core/contents/manifests/settlement_manifest",
        "https://api.github.com/repos/cmiller9851-wq/REDA-Corporate/contents/state_root_test",
        "https://api.github.com/repos/cmiller9851-wq/adaptive-knowledge-fusion-engine/git/trees/main",
        "https://api.github.com/search/code",
        "https://api.github.com/search/commit",
        "https://api.github.com/search/users",
        "https://api.github.com/gists",
        "https://api.github.com/orgs/",
    ),
    "mercury_banking_200": (
        "https://api.mercury.com/api/v1",
        "https://api.mercury.com/v1/accounts/8594X14",
        "https://api.mercury.com/v1/wire",
    ),
    "crypto_and_onchain_200_301_302": (
        "https://api.etherscan.io/api",
        "https://api.etherscan.io/v2/api",
        "https://api.polygonscan.com/api",
        "https://api.blockstream.space/order",
        "https://api.binance.us",
        "https://api.gemini.com",
        "https://api.blockchain.com/v3/exchange/tickers/BTC-USD",
        "https://api.blockchain.info/q/addressbalance/X",
        "https://api.coinbase.com",
        "https://api.coinbase.com/v2/",
        "https://api.coinbase.com/v2/prices/",
        "https://api.coinbase.com/v2/prices/BTC-USD/spot",
        "https://api.coinbase.com/v2/prices/BTC-USDC/spot",
        "https://api.coinbase.com/v2/withdrawals",
        "https://api.coinbase.com/v3/brokerage/accounts",
        "https://api.coinbase.com/api/v3/brokerage/accounts",
        "https://api.coinbase.com/v3/brokerage/accounts/withdrawals/fiat",
        "https://api.dexscreener.io/latest/dex/tokens/",
    ),
    "infra_comms_and_webhooks_200_301_302": (
        "https://api.cloudflare.com/client/v4/accounts/",
        "https://api.cloudflare.com/client/v4/zones/",
        "https://api.twilio.com/2010-04-01/Accounts/",
        "https://api.hsforms.com/submissions/v3/integration/submit/",
        "https://api.magnius.com/documentation/api/webhook-signature-verification",
        "https://api.telegram.org/bot",
        "https://api.duckduckgo.com/",
    ),
}

# Search endpoints return 400/422 without a query; probe them with a real query.
PROBE_QUERIES = {
    "https://api.github.com/search/code": "?q=QuickPrompt+in:file",
    "https://api.github.com/search/commit": "?q=QuickPrompt",
    "https://api.github.com/search/users": "?q=cmiller9851-wq",
}

LIVE_STATUSES = {200, 301, 302}
AUTH_REFUSED_STATUSES = {401, 403, 404, 405, 451}
RATE_LIMITED_STATUSES = {429}


def probe(url: str) -> dict[str, object]:
    headers = {
        "User-Agent": "QuickPrompt-LiveEndpointProbe/1.0",
        "Accept": "application/json",
    }
    if "api.github.com" in url and os.environ.get("GH_TOKEN"):
        headers["Authorization"] = f"Bearer {os.environ['GH_TOKEN']}"
        headers["Accept"] = "application/vnd.github+json"
    probe_url = url + PROBE_QUERIES.get(url, "")
    request = urllib.request.Request(probe_url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            status = int(response.status)
    except urllib.error.HTTPError as exc:
        status = int(exc.code)
    except Exception:  # noqa: BLE001 - network failures classify as dead
        status = 0

    if status in LIVE_STATUSES:
        verdict = "live"
    elif status in AUTH_REFUSED_STATUSES:
        verdict = "auth_refused"
    elif status in RATE_LIMITED_STATUSES:
        verdict = "rate_limited"
    elif status == 0:
        verdict = "dead"
    elif 500 <= status <= 599:
        verdict = "server_error"
    else:
        verdict = "unexpected"
    return {
        "url": url,
        "probe_url": probe_url,
        "status": status,
        "verdict": verdict,
    }


def main() -> int:
    urls = [url for group in LIVE_ENDPOINTS.values() for url in group]
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        results = list(executor.map(probe, urls))

    summary: dict[str, int] = {}
    for result in results:
        summary[str(result["verdict"])] = summary.get(str(result["verdict"]), 0) + 1
    failures = [
        result
        for result in results
        if result["verdict"] in {"dead", "server_error", "unexpected"}
    ]
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "mode": "live_probe",
        "allowlist_groups": list(LIVE_ENDPOINTS),
        "endpoint_count": len(urls),
        "summary": summary,
        "failures": failures,
        "endpoints": results,
        "status": "healthy" if not failures else "attention_required",
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(
        json.dumps(
            {
                "status": report["status"],
                "endpoint_count": len(urls),
                "summary": summary,
                "failures": len(failures),
            }
        )
    )
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
