# Automated Portfolio Operations

The portfolio operator runs every six hours and on demand through GitHub Actions. It inventories both configured owners and verifies the expected core baseline:

- `cmiller9851-wq`: expected 52 repositories.
- `corycardsmem-byte`: expected 1 repository.

Repositories created by approved tooling are reported separately. The managed auxiliaries are `cmiller9851-wq/Holiday-Activity` (Working Copy app), `cmiller9851-wq/ai-software-factory` (worker bot: AI coding-agent factory), and `cmiller9851-wq/unauthorized-use-tracker` (worker bot: draft-only unauthorized-use tracker). They are not silently added to the 53-repository core baseline; the report retains each auxiliary name and reason.

The operator is read-only. It verifies repository counts, duplicate full names, default branches, and the required QuickPrompt operations controls. It writes a redacted `ops/reports/portfolio-health.json` artifact and marks the report `attention_required` when an expected repository or control path is missing. GitHub Actions publishes that report without converting inventory drift into an unavailable artifact.

For private-repository visibility beyond the workflow token, configure a repository secret named `PORTFOLIO_GITHUB_TOKEN` with the minimum read-only repository metadata/content scope needed for the two-account inventory. The workflow falls back to the standard GitHub Actions token for public and repository-local checks.

Run locally from the repository root:

```bash
python3 ops/portfolio_ops.py
```

A healthy run reports 53 core repositories, plus any explicitly classified auxiliaries, with zero errors. The workflow does not modify repositories, issue payments, change Stripe settings, or alter Workspace data.

Run `python3 ops/evidence/manifest_inventory.py` to create a redacted, hash-stamped index of root JSON manifests. The index flags malformed JSON and fields that require evidence review; it does not rewrite or delete source manifests.
