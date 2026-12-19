# GitHub Secrets / API-Key Wiring Policy — Official Docs Summary

Date: 2026-12-19
Scope: Actionable rules distilled **only** from official `docs.github.com` pages read for this note. No secret values are included. Plan/availability limits are noted where GitHub states them; verify current plan entitlements before relying on a gated feature.

## 1. Choose the credential type first (do not default to a PAT)

- **GitHub Actions → GitHub API:** use the built-in `GITHUB_TOKEN` first. It is per-job and scoped by the workflow `permissions` key.
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
  - https://docs.github.com/en/actions/tutorials/authenticate-with-github_token#modifying-the-permissions-for-the-github_token
- **Personal API / CLI use:** a personal access token (PAT) is appropriate.
- **On behalf of an organization/another user, or a long-lived integration:** use a GitHub App, not a shared PAT. Do not share a PAT with others.
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
  - https://docs.github.com/en/enterprise-cloud@latest/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- **Actions → cloud provider (AWS/Azure/GCP/Vault, etc.):** prefer OIDC federation over storing a long-lived cloud key as a GitHub secret (see §7).
  - https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers
- **Third-party API key needed in CI:** store it as an encrypted Actions/environment/organization secret (narrowest scope, §3), or in an external secret manager; never hardcode it.
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets

## 2. Never commit secrets — private repos included

- Never hardcode tokens, keys, or app secrets in code or workflow YAML. Sensitive data must never be plaintext in workflow files.
- Do not push unencrypted credentials to **any** repository, even a private one.
- If a `.env` file is unavoidable locally, encrypt it and never push it.
- Do not share credentials over unencrypted messaging/email, and do not pass a PAT as plaintext on the command line.
- Treat every token/key like a password.
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
  - https://docs.github.com/en/actions/reference/security/secure-use

## 3. Actions secrets: narrowest scope, explicit reference

- Create secrets at the narrowest level that works:
  1. **Environment secret** — only jobs referencing that environment, and only after its protection rules pass (preferred for production/deploy credentials).
  2. **Repository secret** — workflows in that one repository.
  3. **Organization secret** — only with a repository-access policy (all / private-only / selected list); prefer selected repositories. Note: organization secrets/variables are not accessible by private repositories on GitHub Free.
- Reference a secret explicitly via the `secrets` context as a step input or, preferably, an environment variable: `env: { NAME: ${{ secrets.NAME }} }`.
- An unset secret expression returns an empty string — fail closed in the job if a required secret is empty; do not silently continue.
- Secrets cannot be referenced directly in `if:` conditionals; map to a job-level `env` value and test that.
- Avoid passing secrets on a command line (visible via `ps`/audit capture). Use environment variables, STDIN, or the target tool's supported mechanism; if a CLI argument is unavoidable, quote the shell variable properly (secrets often contain shell-special characters).
- Large secrets (>48 KB): GitHub documents an encrypt-file + passphrase-secret workaround and Base64 for small binary blobs, with explicit warnings that printed values are **not** redacted in the workaround and Base64 is not encryption. Prefer a secret manager/OIDC instead where possible.
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets

**Critical blast-radius rule:** any user with write access to a repository has read access to all secrets configured in that repository (via a workflow). Therefore: minimize writers, minimize each credential's own privilege at its issuer, and gate production secrets behind environments/reviewers.
- https://docs.github.com/en/actions/reference/security/secure-use

## 4. `GITHUB_TOKEN` permissions: least privilege, per job

- Set the default `GITHUB_TOKEN` permission to read-only for repository contents; raise permissions only for the individual jobs that need them.
- Declare `permissions:` explicitly at workflow level (minimal) and override per job with only the scopes that job needs (e.g. `contents: read`, plus `issues: write` only for the job that opens issues).
- Remember an action can access `GITHUB_TOKEN` via the `github.token` context even if the workflow does not explicitly pass it — limiting `permissions` is the control.
- If a workflow needs permissions `GITHUB_TOKEN` cannot provide, prefer a GitHub App installation token generated in-workflow; a PAT stored as a secret is the fallback, scoped per §5.
  - https://docs.github.com/en/actions/reference/security/secure-use
  - https://docs.github.com/en/actions/tutorials/authenticate-with-github_token#modifying-the-permissions-for-the-github_token
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure

## 5. Fine-grained PATs (preferred over classic)

- GitHub recommends fine-grained PATs over classic PATs whenever possible. Classic PATs grant access to all repositories in organizations you can access plus all personal repositories — avoid them unless a documented feature gap forces it.
- For each fine-grained PAT:
  - **One resource owner** (single user or organization); it cannot reach other owners' resources.
  - **Only select repositories** — choose the minimal repository access that meets the need (tokens always include read-only access to public repositories).
  - **Minimal permissions** — grant only the specific repository/organization/account permissions required; check the REST endpoint's documented required permissions before granting.
  - **Shortest expiration** you can operate with; do not choose infinite lifetime. GitHub highly recommends adding an expiration; unused PATs are automatically removed after a year, which is a backstop, not a rotation policy.
  - Name/describe the token by purpose so it can be audited and revoked confidently.
  - Expect organization/enterprise approval where the owner requires it; a pending token can only read public resources until approved.
- Limit is 50 fine-grained PATs per user; if you need more tokens or are building automations, GitHub directs you to a GitHub App.
- Store a PAT used by a script as an Actions secret (or Codespaces secret) rather than in code; locally, use GitHub CLI / Git Credential Manager or another secure credential store instead of creating a PAT where possible.
  - https://docs.github.com/en/enterprise-cloud@latest/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure

## 6. Environments: gate production secrets behind review

- Put deploy/production credentials in an **environment** (e.g. `production`), not as plain repository secrets.
- A job referencing an environment does not run, and cannot access environment secrets, until all protection rules pass.
- Configure, as applicable:
  - **Required reviewers** (up to 6 people/teams; one approval suffices) and **Prevent self-review**.
  - **Wait timer** before the job may proceed.
  - **Deployment branches/tags** — restrict which refs may deploy/access the environment.
  - Disallow administrator bypass of protection rules where appropriate.
  - Custom deployment protection rules (GitHub Apps) where available.
- Availability caveat (GitHub-stated): environments/environment secrets/deployment protection rules are available in public repositories on all current plans; private/internal repository access requires GitHub Pro/Team/Enterprise, and on Free/Pro/Team some rules (wait timer, required reviewers) are public-repository-only. On GitHub Free, converting a repo to private causes configured protection rules/environment secrets to be ignored.
- Warning: running a workflow that references a non-existent environment creates it with **no** protection rules or secrets (implicit Pages builds excepted). Pre-create and configure environments; do not let a typo'd workflow create an ungated one. Anyone who can edit workflows can create environments via a workflow file; only repository admins can configure them.
  - https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
  - https://docs.github.com/en/actions/reference/security/secure-use

## 7. OIDC: eliminate long-lived cloud secrets

- Configure the cloud provider to trust GitHub's OIDC provider as a federated identity, then exchange the per-job OIDC JWT for a short-lived cloud access token valid only for that job.
- **Must define at least one trust condition** on the cloud role so untrusted repositories/workflows cannot request tokens for your resources. Condition on the narrowest claims available (repository/environment/ref as supported by the provider).
- Workflow change is two parts: add `permissions: { id-token: write }` (this only allows requesting the OIDC token; it grants no write access to resources) and use the cloud provider's official login action to exchange the token. Prefer the official action / Actions core toolkit over hand-rolled token handling.
- When environments are used in workflows or OIDC policies, add environment protection rules (e.g. restrict deploying branches/tags) for additional security.
- Dependabot OIDC tokens carry `event_name: dynamic`; if the trust policy is meant for Actions workflows only and the provider supports `event_name` conditions, allow only expected event names.
  - https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers
  - https://docs.github.com/en/actions/reference/security/secure-use

## 8. Fork PRs and privileged triggers

- With the exception of `GITHUB_TOKEN`, **secrets are not passed to the runner when a workflow is triggered from a forked repository**. Design fork-PR CI to run without secrets; do not work around this by exposing secrets to untrusted code.
- `pull_request_target` and `workflow_run` are **privileged** triggers: they may have repository write access and access to referenced secrets and share the main branch cache. Combined with checking out an untrusted PR, they can lead to repository takeover.
  - Avoid `pull_request_target` unless necessary; prefer `workflow_run` for privilege separation, and only when the privileged context is actually needed.
  - Never explicitly check out untrusted code (fork PR head, uncontrolled repos) in these workflows; treat artifacts from other workflows with caution.
- Secrets are **not automatically passed to reusable workflows** — pass only the specific secrets the called workflow needs.
- Secrets are **not available to workflows triggered by Dependabot events** (use Dependabot secrets where that access is intended, §9).
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
  - https://docs.github.com/en/actions/reference/security/secure-use

## 9. Dependabot: separate secret store, read-only registry access

- Dependabot private-registry credentials are **Dependabot secrets** (repository or organization level, encrypted), referenced in `dependabot.yml` as `${{ secrets.NAME }}` under `registries:` — they are distinct from Actions secrets, and Actions secrets are not available to Dependabot-triggered workflows.
- Scope organization Dependabot secrets to the specific repositories that need them.
- For GitHub Packages/Container registry, Dependabot can authenticate with its `GITHUB_TOKEN`; grant **Read** access only — Dependabot only needs to pull packages.
- Prefer OIDC for private-registry authentication where supported, to avoid storing long-lived registry credentials.
- Keep actions/reusable-workflow references updated with Dependabot, since updates carry security fixes.
  - https://docs.github.com/en/enterprise-server@3.8/code-security/dependabot/working-with-dependabot/configuring-access-to-private-registries-for-dependabot
  - https://docs.github.com/en/actions/reference/security/secure-use

## 10. Masking and log hygiene (redaction is best-effort)

- Automatic redaction is **not guaranteed**: transformed secret values may not match the registered value.
- Never store sensitive data as plaintext in workflow files. Mask any sensitive value that is not already a GitHub secret with `::add-mask::VALUE`.
- **Never use structured data (JSON/XML/YAML blob) as a secret** — create individual secrets per sensitive value so redaction can match exactly.
- **Register derived values:** if a secret generates another sensitive value (e.g. a signed JWT from a private key) or is transformed/encoded (Base64, URL-encoded), register the new value as a secret/mask too.
- Audit handling: review workflow/action source to confirm secrets are not sent to unintended hosts or printed; manually review run logs after testing valid and invalid inputs (tools may leak secrets to STDOUT/STDERR on error).
- If an unredacted secret reaches a workflow log: **delete the log and rotate the secret.**
  - https://docs.github.com/en/actions/reference/security/secure-use
  - https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets

## 11. Workflow supply-chain hardening around secrets

- A compromised action in a workflow can access all secrets configured on the repository and may use `GITHUB_TOKEN` to write to it. Therefore:
  - Prefer a workflow dependency **lockfile** where adoptable (records exact commits incl. transitive deps; GitHub calls this the strongest protection, superseding SHA pinning).
  - Otherwise **pin actions to a full-length commit SHA** (verify it is from the action's own repository, not a fork); pin to a tag only if you trust the creator, knowing tags can move.
  - Audit third-party action/reusable-workflow source for secret handling before passing it any secret.
- Protect workflow files with `CODEOWNERS` (e.g. `.github/workflows`) so changes require designated-reviewer approval.
- Prevent script injection: never interpolate untrusted context (PR titles, issue bodies, etc.) directly into `run:` shell scripts. Pass via an intermediate `env:` variable and quote shell variables, or use a JavaScript action that receives the value as an argument.
- Consider disabling/limiting workflows creating or approving pull requests, so automation cannot merge without oversight.
  - https://docs.github.com/en/actions/reference/security/secure-use

## 12. Secret scanning and push protection

- **Secret scanning** scans the entire Git history on all branches (plus issues, PRs, Discussions, wikis, secret gists) for hardcoded credentials, and periodically rescans when new secret types are added. Availability: automatic and free for public repositories; organization-owned private/internal repos require GitHub Secret Protection on Team/Enterprise Cloud; user-owned private repos require Enterprise Cloud with managed users (or Enterprise Server with Secret Protection). Do not assume a private personal repo is covered.
- Enable/expand where available: generic patterns (private keys, connection strings, generic API keys), custom patterns for org-specific secrets, and validity checks to prioritize still-active credentials.
- Partner-program secrets are reported directly to the provider (which may revoke them) and may not appear in your repository alerts — absence of an alert is not proof a leaked partner secret is still safe; rotate it yourself.
- **Push protection** is the preventive counterpart: it blocks pushes containing detected secrets *before* they reach the repository (command-line pushes, GitHub UI commits, REST API requests, and GitHub MCP server interactions on public repos). Repository-level push protection is enabled at repo/org/enterprise level and requires GitHub Secret Protection; user-level push protection is GitHub.com-only, on by default, and stops pushes of secrets to public repositories. By default anyone with write access can bypass repository push protection by giving a reason — treat every bypass alert as an incident to review, and restrict bypass where your plan allows.
- On any secret-scanning alert: **rotate the affected credential immediately.** Removing it from history is time-intensive and often unnecessary once revoked.
  - https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning
  - https://docs.github.com/en/enterprise-server@3.19/code-security/concepts/secret-security/push-protection
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure

## 13. Rotation, audit, and incident response

- Periodically review registered secrets: confirm each is still required, delete unused ones, and **rotate periodically** to shrink the window in which a compromised secret is valid. Pair every secret with an owner, purpose, scope, and expiry/rotation date in your inventory (names/metadata only — never values).
- Audit how secrets are used (workflow/action source, destination hosts, logs) on a recurring basis.
- Leak playbook, in order:
  1. Generate a new credential at the issuer.
  2. Replace the old credential everywhere it is stored/accessed (Actions/environment/org/Dependabot secrets, secret manager, local stores).
  3. Delete/revoke the old compromised credential. For a secret exposed in a log, also delete the log.
  4. Only then consider history cleanup. If the exposed data is a revocable secret, revoke/rotate first — after revocation, rewriting history is generally unnecessary; GitHub recommends history rewriting mainly for data that cannot be revoked/rotated (e.g. personal data, IP). If you do rewrite (e.g. `git-filter-repo`), coordinate with everyone who cloned, expect changed hashes, temporarily relaxed branch protection, recontamination risk from stale clones, and continued accessibility in forks/cached views.
- Have this breach plan written before an incident, not during one.
  - https://docs.github.com/en/actions/reference/security/secure-use
  - https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
  - https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  - https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning

## Quick checklist for wiring a new API key / endpoint

1. Can OIDC, `GITHUB_TOKEN`, or a GitHub App replace this key? If yes, do that instead of storing a long-lived secret.
2. At the issuer, create a dedicated credential scoped to the minimum permissions/resources, with the shortest practical expiry.
3. Store it at the narrowest GitHub scope: environment (with required reviewers + branch restrictions) > repository > organization (selected repos only). Dependabot-only access goes in Dependabot secrets.
4. Reference it only in the job/step that needs it, via `env:`; never inline it in `run:`, never pass it as a CLI argument, never echo it.
5. Set workflow `permissions:` to minimal read; elevate per job only. Add `id-token: write` only to OIDC jobs.
6. Pin every third-party action to a full commit SHA (or use a lockfile); audit what it does with secrets.
7. Confirm the workflow is not reachable with secrets from fork PRs / `pull_request_target` / `workflow_run` checking out untrusted code.
8. Mask any derived/transformed sensitive values; store one secret per value, never a JSON blob.
9. Verify secret scanning + push protection status for the repo's visibility/plan; add custom patterns for internal key formats.
10. Record owner/purpose/scope/expiry in the secret inventory; schedule rotation; know the revoke-and-replace steps before go-live.

## Sources (official docs.github.com only)

- Secure use reference — https://docs.github.com/en/actions/reference/security/secure-use
- Using secrets in GitHub Actions — https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
- Use GITHUB_TOKEN for authentication in workflows — https://docs.github.com/en/actions/tutorials/authenticate-with-github_token#modifying-the-permissions-for-the-github_token
- Managing environments for deployment — https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- Configuring OpenID Connect in cloud providers — https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers
- Managing your personal access tokens — https://docs.github.com/en/enterprise-cloud@latest/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- Keeping your API credentials secure — https://docs.github.com/en/rest/authentication/keeping-your-api-credentials-secure
- Secret scanning — https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning
- Push protection — https://docs.github.com/en/enterprise-server@3.19/code-security/concepts/secret-security/push-protection
- Configuring access to private registries for Dependabot — https://docs.github.com/en/enterprise-server@3.8/code-security/dependabot/working-with-dependabot/configuring-access-to-private-registries-for-dependabot
- Removing sensitive data from a repository — https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
