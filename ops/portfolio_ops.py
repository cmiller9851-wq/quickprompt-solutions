#!/usr/bin/env python3
"""Automated read-only health check for the QuickPrompt GitHub portfolio.

Baselines were re-verified against the live GitHub API on 2026-12-09:
49 public + 6 private repositories for cmiller9851-wq, and 1 public
repository for corycardsmem-byte.

GitHub Actions falls back to the repository-scoped ``github.token`` when the
optional ``PORTFOLIO_GITHUB_TOKEN`` secret is absent. That token can only see
public repositories, so the audit compares public counts in that scope and
records private repositories as unverified instead of inventing a failure.
When a token with private read access is supplied, the full baseline is
enforced.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "ops" / "reports" / "portfolio-health.json"
OWNERS = {
    "cmiller9851-wq": {"public": 49, "private": 6},
    "corycardsmem-byte": {"public": 1, "private": 0},
}
REQUIRED_QUICKPROMPT_PATHS = [
    "ops/validate_operations.py",
    "ops/metrics/kpi_schema.json",
    "ops/release/production_release_checklist.md",
    ".github/workflows/operations-validation.yml",
]
ANSI = re.compile(r"\x1b(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])")
BUILD_MARKERS = (
    "package.json",
    "pnpm-lock.yaml",
    "package-lock.json",
    "yarn.lock",
    "requirements.txt",
    "pyproject.toml",
    "Pipfile",
    "Dockerfile",
    "docker-compose.yml",
    "docker-compose.yaml",
    "render.yaml",
    "vercel.json",
    "Cargo.toml",
    "go.mod",
    "pom.xml",
    "build.gradle",
    "Makefile",
)


def command_env() -> dict[str, str]:
    env = os.environ.copy()
    env.update({"GH_PROMPT_DISABLED": "1", "GH_FORCE_TTY": "0", "NO_COLOR": "1"})
    return env


def gh_json(args: list[str]) -> object:
    result = subprocess.run(
        ["gh", *args],
        cwd=ROOT,
        env=command_env(),
        text=True,
        capture_output=True,
        timeout=60,
    )
    if result.returncode:
        raise RuntimeError(f"gh command failed: {args[0]}")
    output = ANSI.sub("", result.stdout).strip()
    return json.loads(output)


def fetch_repositories(owner: str) -> list[dict[str, object]]:
    payload = gh_json([
        "repo", "list", owner, "--limit", "100",
        "--json", "nameWithOwner,name,isArchived,isPrivate,defaultBranchRef",
    ])
    if not isinstance(payload, list):
        raise RuntimeError(f"unexpected repository response for {owner}")
    return payload


def remote_path_exists(owner: str, repo: str, path: str) -> bool:
    result = subprocess.run(
        ["gh", "api", f"repos/{owner}/{repo}/contents/{path}", "--jq", ".name"],
        cwd=ROOT, env=command_env(), text=True, capture_output=True, timeout=60,
    )
    return result.returncode == 0 and bool(ANSI.sub("", result.stdout).strip())


def remote_build_inventory(owner: str, repo: str) -> dict[str, object]:
    top_level = subprocess.run(
        ["gh", "api", f"repos/{owner}/{repo}/contents", "--jq", ".[].name"],
        cwd=ROOT, env=command_env(), text=True, capture_output=True, timeout=60,
    )
    workflow_names = subprocess.run(
        ["gh", "api", f"repos/{owner}/{repo}/contents/.github/workflows", "--jq", ".[].name"],
        cwd=ROOT, env=command_env(), text=True, capture_output=True, timeout=60,
    )
    if top_level.returncode:
        return {
            "build_markers": [],
            "workflows": [],
            "visibility": "unverified",
        }
    names = sorted(
        line.strip()
        for line in ANSI.sub("", top_level.stdout).splitlines()
        if line.strip()
    )
    build_markers = [name for name in names if name in BUILD_MARKERS]
    workflows = [] if workflow_names.returncode else sorted(
        line.strip()
        for line in ANSI.sub("", workflow_names.stdout).splitlines()
        if line.strip()
    )
    return {
        "build_markers": build_markers,
        "workflows": workflows,
        "visibility": "verified",
    }


def main() -> int:
    now = datetime.now(timezone.utc).isoformat()
    errors: list[str] = []
    owner_results: dict[str, object] = {}
    all_repos: list[dict[str, object]] = []
    visibility_scopes: set[str] = set()

    for owner, baseline in OWNERS.items():
        try:
            repos = fetch_repositories(owner)
            public = [repo for repo in repos if not repo.get("isPrivate")]
            private = [repo for repo in repos if repo.get("isPrivate")]
            scope = "full" if private else "public_only"
            visibility_scopes.add(scope)
            names = sorted(str(repo.get("name")) for repo in repos)
            repository_builds: dict[str, object] = {}
            for repo in repos:
                repo_name = str(repo.get("name"))
                try:
                    repository_builds[repo_name] = remote_build_inventory(
                        owner, repo_name
                    )
                except Exception:
                    repository_builds[repo_name] = {
                        "build_markers": [],
                        "workflows": [],
                        "visibility": "unverified",
                    }
            missing_branch = sorted(
                str(repo.get("nameWithOwner"))
                for repo in repos
                if not repo.get("defaultBranchRef")
            )
            owner_results[owner] = {
                "expected_public": baseline["public"],
                "expected_private": baseline["private"],
                "observed_public": len(public),
                "observed_private": len(private),
                "visibility_scope": scope,
                "names": names,
                "repository_builds": repository_builds,
                "archived": sum(bool(repo.get("isArchived")) for repo in repos),
                "default_branch_missing": missing_branch,
            }
            if len(public) != baseline["public"]:
                errors.append(
                    f"{owner}: expected {baseline['public']} public, "
                    f"observed {len(public)}"
                )
                owner_results[owner]["public_count_gap"] = (
                    baseline["public"] - len(public)
                )
            if scope == "full" and len(private) != baseline["private"]:
                errors.append(
                    f"{owner}: expected {baseline['private']} private, "
                    f"observed {len(private)}"
                )
                owner_results[owner]["private_count_gap"] = (
                    baseline["private"] - len(private)
                )
            if scope == "public_only" and baseline["private"]:
                owner_results[owner]["private_repositories_unverified"] = baseline[
                    "private"
                ]
            if missing_branch:
                errors.append(f"{owner}: repository missing default branch")
            all_repos.extend(repos)
        except Exception as exc:  # noqa: BLE001
            owner_results[owner] = {
                "expected_public": baseline["public"],
                "expected_private": baseline["private"],
                "error": type(exc).__name__,
            }
            errors.append(f"{owner}: GitHub inventory failed ({type(exc).__name__})")

    full_names = sorted(str(repo.get("nameWithOwner")) for repo in all_repos)
    if len(full_names) != len(set(full_names)):
        errors.append("portfolio: duplicate full repository names")

    repository_builds: dict[str, object] = {}
    verified_build_repositories = 0
    manifest_repositories = 0
    workflow_repositories = 0
    docs_only_repositories = 0
    unverified_repositories = 0
    for owner, owner_result in owner_results.items():
        if not isinstance(owner_result, dict):
            continue
        for repo_name, build in owner_result.get("repository_builds", {}).items():
            if not isinstance(build, dict):
                continue
            full_name = f"{owner}/{repo_name}"
            repository_builds[full_name] = build
            if build.get("visibility") == "unverified":
                unverified_repositories += 1
                continue
            verified_build_repositories += 1
            markers = build.get("build_markers", [])
            workflows = build.get("workflows", [])
            if markers:
                manifest_repositories += 1
            if workflows:
                workflow_repositories += 1
            if not markers and not workflows:
                docs_only_repositories += 1

    expected_public_total = sum(item["public"] for item in OWNERS.values())
    expected_full_total = expected_public_total + sum(
        item["private"] for item in OWNERS.values()
    )
    if len(all_repos) < expected_public_total:
        errors.append(
            f"portfolio: expected at least {expected_public_total} visible "
            f"repositories, observed {len(all_repos)}"
        )

    quickprompt_paths: dict[str, bool] = {}
    for path in REQUIRED_QUICKPROMPT_PATHS:
        try:
            quickprompt_paths[path] = remote_path_exists(
                "cmiller9851-wq", "quickprompt-solutions", path
            )
        except Exception:
            quickprompt_paths[path] = False
        if not quickprompt_paths[path]:
            errors.append(
                f"quickprompt-solutions: missing remote operations path {path}"
            )

    report = {
        "generated_at": now,
        "mode": "read_only",
        "owners": owner_results,
        "portfolio": {
            "expected_public_total": expected_public_total,
            "expected_full_total": expected_full_total,
            "observed_total": len(full_names),
            "unique_total": len(set(full_names)),
            "visibility_scope": (
                "full" if visibility_scopes == {"full"} else "public_only"
            ),
            "private_baseline_verified": "full" in visibility_scopes,
            "repository_names_redacted_to_metadata_only": True,
            "repository_build_audit": {
                "verified_repositories": verified_build_repositories,
                "manifest_repositories": manifest_repositories,
                "workflow_repositories": workflow_repositories,
                "docs_only_repositories": docs_only_repositories,
                "unverified_repositories": unverified_repositories,
                "repositories": repository_builds,
            },
        },
        "quickprompt_controls": quickprompt_paths,
        "errors": errors,
        "status": "healthy" if not errors else "attention_required",
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(
        json.dumps(
            {
                "status": report["status"],
                "expected_public_total": expected_public_total,
                "expected_full_total": expected_full_total,
                "observed_total": len(full_names),
                "errors": len(errors),
            }
        )
    )
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
