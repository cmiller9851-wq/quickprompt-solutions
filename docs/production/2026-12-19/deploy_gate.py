#!/usr/bin/env python3
"""No-failed-code deploy gate (Dec 19, 2026).

Every production deploy path imports this and calls require_green(<lane>)
BEFORE reading secrets, generating args, staging chunks, or mutating
anything. There is no skip flag and no env bypass: if any suite in the
lane fails, times out, is missing, or the worker source changes while
suites run, the gate exits nonzero and the deploy does not happen.

Lanes:
  atlas   atlas-worker/test*.mjs (all of them, discovered at runtime)
  site    test-site-kv-graceful.mjs, test-site-routes-kv.mjs,
          test-blended-platform.mjs
  supreme supreme-intelligence-worker/test*.mjs
  all     atlas + site + supreme + chip sim + contract stack (npm test,
          only if node_modules already present) + secure gateway +
          settlement control

CLI: python3 deploy_gate.py [atlas|site|supreme|all]   (default all)
QP_GATE_EXTRA_SUITE may ADD one extra suite file (never remove any);
it exists so the refusal path itself can be proven with a failing suite.
"""
import glob
import hashlib
import os
import shutil
import subprocess
import sys
import time

BASE = os.path.dirname(os.path.abspath(__file__))
NODE = os.environ.get("QP_NODE_BIN") or shutil.which("node")
TIMEOUT_S = 600

WORKERS = {
    "atlas": os.path.join(BASE, "atlas-worker", "worker.js"),
    "site": os.path.join(BASE, "quickprompt-site-worker-v3.js"),
    "supreme": os.path.join(BASE, "supreme-intelligence-worker", "worker.js"),
}


def _sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def _suites(lane):
    """[(label, argv, cwd)] discovered dynamically; missing = fail."""
    if not NODE or not os.path.exists(NODE):
        sys.exit("fail-closed: node not found — deploy gate cannot run suites")
    out = []
    if lane in ("atlas", "all"):
        files = sorted(glob.glob(os.path.join(BASE, "atlas-worker", "test*.mjs")))
        if len(files) < 40:
            sys.exit(f"fail-closed: atlas suites missing ({len(files)} found, expect >=40)")
        out += [(os.path.basename(f), [NODE, f], os.path.join(BASE, "atlas-worker")) for f in files]
    if lane in ("site", "all"):
        for name in ("test-site-kv-graceful.mjs", "test-site-routes-kv.mjs",
                     "test-blended-platform.mjs"):
            f = os.path.join(BASE, name)
            if not os.path.isfile(f):
                sys.exit(f"fail-closed: site suite missing: {name}")
            out.append((name, [NODE, f], BASE))
    if lane in ("supreme", "all"):
        files = sorted(glob.glob(os.path.join(BASE, "supreme-intelligence-worker", "test*.mjs")))
        if len(files) < 3:
            sys.exit(f"fail-closed: supreme suites missing ({len(files)} found, expect >=3)")
        out += [(f"supreme/{os.path.basename(f)}", [NODE, f],
                 os.path.join(BASE, "supreme-intelligence-worker")) for f in files]
    if lane == "all":
        chip = os.path.join(BASE, "chip-stack-2026-12-19", "sim", "test_qp_chip_sim.py")
        gw = os.path.join(BASE, "secure-gateway-2026-12-19", "test", "gateway.test.mjs")
        settle = os.path.join(BASE, "settlement-control-2026-12-14")
        contract = os.path.join(BASE, "contract-stack-2026-12-19")
        for label, path in (("chip", chip), ("gateway", gw), ("settlement", settle)):
            if not os.path.exists(path):
                sys.exit(f"fail-closed: {label} suite missing: {path}")
        out.append(("chip/test_qp_chip_sim.py", [sys.executable, chip], os.path.dirname(chip)))
        out.append(("gateway/gateway.test.mjs", [NODE, "--test", gw], os.path.dirname(os.path.dirname(gw))))
        out.append(("settlement/unittest", [sys.executable, "-m", "unittest", "discover", "-s", "tests"], settle))
        if os.path.isdir(os.path.join(contract, "node_modules")):
            npm = shutil.which("npm")
            if not npm:
                sys.exit("fail-closed: npm not found — contract suite cannot run")
            out.append(("contract/npm-test", [npm, "test", "--silent"], contract))
        else:
            sys.exit("fail-closed: contract-stack node_modules missing — suite cannot run")
    extra = os.environ.get("QP_GATE_EXTRA_SUITE", "").strip()
    if extra:
        if not os.path.isfile(extra):
            sys.exit(f"fail-closed: QP_GATE_EXTRA_SUITE missing: {extra}")
        out.append((f"extra/{os.path.basename(extra)}", [NODE, extra], BASE))
    return out


def require_green(lane):
    """Run every suite in lane; exit nonzero on ANY failure. Returns count."""
    if lane not in ("atlas", "site", "supreme", "all"):
        sys.exit(f"fail-closed: unknown deploy-gate lane {lane!r}")
    workers = [WORKERS[lane]] if lane != "all" else list(WORKERS.values())
    for w in workers:
        if not os.path.isfile(w):
            sys.exit(f"fail-closed: worker missing: {w}")
    before = {w: _sha(w) for w in workers}
    suites = _suites(lane)
    print(f"deploy-gate[{lane}]: running {len(suites)} suites — deploy refused on any failure")
    failures = []
    t0 = time.time()
    for label, argv, cwd in suites:
        try:
            r = subprocess.run(argv, cwd=cwd, capture_output=True, text=True,
                               timeout=TIMEOUT_S)
        except subprocess.TimeoutExpired:
            failures.append((label, f"TIMEOUT after {TIMEOUT_S}s"))
            print(f"  FAIL {label} (timeout)")
            continue
        if r.returncode != 0:
            tail = ((r.stdout or "") + (r.stderr or "")).strip().splitlines()[-15:]
            failures.append((label, "\n".join(tail)))
            print(f"  FAIL {label} exit={r.returncode}")
        else:
            last = ((r.stdout or "").strip().splitlines() or ["ok"])[-1][:100]
            print(f"  ok   {label} — {last}")
    for w in workers:
        if _sha(w) != before[w]:
            failures.append((os.path.basename(w), "worker source changed during gate run"))
    if failures:
        print(f"deploy-gate[{lane}]: {len(failures)} FAILURE(S) — DEPLOY REFUSED")
        for label, detail in failures:
            print(f"--- {label}\n{detail}")
        sys.exit(1)
    print(f"deploy-gate[{lane}]: {len(suites)}/{len(suites)} suites green "
          f"in {time.time() - t0:.1f}s — deploy allowed")
    return len(suites)


if __name__ == "__main__":
    require_green(sys.argv[1] if len(sys.argv) > 1 else "all")
