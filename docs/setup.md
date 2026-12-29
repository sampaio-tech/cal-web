# Static site delivery

## Operating model

The [currency-api reference](https://github.com/sampaio-tech/currency-api/tree/78a9b466e8897ed1cb5a49517ccab8dfee7869a5) uses GitHub Actions to generate static content in dist and upload snapshots. Its README, docs/SETUP.md, daily.yml, sub-daily.yml and static-deploy.yml informed this design. This site builds from committed sources on Node 22.24.0. There is no scheduled fetch, Pages project, database, server code, R2 upload or DNS management.

The [Static site workflow](../.github/workflows/site.yml) runs on pushes and pull requests targeting main. A manual run with publish unchecked does the same. Each produces a local preview artifact with localhost canonical URLs, noindex and a disallow-all robots policy. Preview has no public URL and requires no Cloudflare credentials. Build jobs use a read-only repository token, disable checkout credential persistence, omit dependency lifecycle scripts and run actions pinned to full commit hashes.

Only an explicit dispatch on main with publish checked and the repository variable ENABLE_SITE_PRODUCTION set to true builds a production candidate. It sets SITE_ORIGIN to https://macrosecret.com only for that build step. Approval of the production environment authorizes a separate artifact-only publish job. The token is available only to its final step. Production jobs are serialized. A newer pending request can replace an older pending one, so check the exact run and commit before approving.

## 1. Verify locally

Use a fresh checkout. Never reuse an output directory containing an earlier catalog. Node 22.24.0 includes npm. No Cloudflare login is needed.

```sh
npm ci --ignore-scripts --no-fund --no-audit
npm test
npm run build
npm run verify
WRANGLER_SEND_METRICS=false npm run assets:dry
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://localhost:8080/ and /en-us/. Stop the server before changing build modes. With Chrome and Python available, run npm run review for the interactive checks. The GitHub job performs the static checks and domain tests. In a separate clean checkout, simulate production without credentials using the following commands after installing dependencies.

```sh
SITE_ORIGIN=https://macrosecret.com npm run build
npm run verify -- --production
WRANGLER_SEND_METRICS=false npm run assets:dry
```

The verifier parses every HTML document and checks internal paths and fragments, referenced assets, page titles, descriptions, language direction, JSON-LD, self-canonical URLs, reciprocal alternate languages, sitemap coverage and indexing policy. It checks versioned catalog integrity and rejects unapproved files or any real food payload. Publication tests cover licensing with synthetic records. The site ships an empty catalog until a separately reviewed data integration changes that rule. External citations must use HTTPS and require editorial review. They are not crawled by CI.

## 2. Prepare GitHub only when a release is authorized

- [ ] In Actions, confirm a successful preview on the intended main commit. Download its artifact, unpack it and run sha256sum --check SHA256SUMS from its root, or shasum -a 256 -c SHA256SUMS on macOS. The artifact contains dist and the checksum list, retained for seven days.
- [ ] In Settings → Environments create production. Restrict deployments to the main branch, require an independent reviewer, prevent self-review and disable administrator bypass where supported. Confirm the protection rules with the repository owner. A workflow file alone cannot establish these settings. If reviewer protection is unavailable, leave the release switch disabled.
- [ ] Protect main, require a passing build and review changes to workflows, dependencies and Wrangler configuration. Review environment access before any dispatch. Do not use pull_request_target.
- [ ] In the Cloudflare account confirm the service name macrosecret-web is reserved for this site. Record the last good version if one exists. The static-only configuration points at dist, uses directory URLs, returns missing assets as missing and disables workers.dev and preview URLs. There is no Worker entry point, binding, domain or route. Domain attachment is a separately authorized operation. An assets upload alone will not establish a public domain.
- [ ] Create a short-lived API token scoped to that single account with Workers Scripts Edit. Do not grant DNS, zone, route, billing, Pages or storage access. Never use a global key. Store the token as the production environment secret CLOUDFLARE_API_TOKEN. Set CLOUDFLARE_ACCOUNT_ID as an environment variable containing the intended account identifier. No repository secret or personal access token is required.
- [ ] Under Settings → Secrets and variables → Actions → Variables leave the repository variable ENABLE_SITE_PRODUCTION absent or false until release approval. Set it to the literal true only for the release window. The build must evaluate this switch before entering the environment.

## 3. First deployment

1. Review translations and rights, including pending human review in locales/review.json. Establish the expected version, approver and recovery plan. Verify the canonical host independently. Run a manual preview with publish unchecked first.
2. After separate release authorization, enable the switch. In Actions → Static site → Run workflow select main and check publish. Confirm the source SHA. A closed switch or another ref rejects this request.
3. Wait for the build and inspect its production artifact before approving the protected job. Verify SHA256SUMS, the origin in both sitemaps, links, robots and canonical metadata. Reject the deployment on any discrepancy. The job checks the checksum list against the build output and recomputes every path and digest before Wrangler runs. It does not rebuild or publish the checksum list.
4. Approve only the intended production run. Record the Cloudflare version identifier and workflow run. Reset ENABLE_SITE_PRODUCTION to false. No secrets should be printed or attached to tickets. If the site already has an approved public route, verify both home pages, the BMI flow, CSS, robots, sitemap.xml, the two language sitemaps and a missing URL returning 404. Otherwise verify the deployment in Cloudflare and leave routing unchanged.
5. For a retry create a new workflow dispatch. Re-running only the publish job cannot consume a previous attempt's artifact. Do not relax verification or copy preview files into production.

## 4. Rollback

1. Close the release switch, reject queued approvals and stop any active release before recovery. Record the failing version and symptom.
2. With owner authorization, use Cloudflare Workers & Pages → macrosecret-web → Deployments to roll back to the identified known-good version if supported and still eligible. Confirm the previous assets and rights remain valid. Never restore a withdrawn dataset.
3. If no eligible version exists, revert the faulty change through a reviewed Git commit, run CI and use the same gated release flow. A first release has no previous version. Keep an unconnected service unconnected until its replacement passes verification.
4. Repeat the checks above and document the outcome. Revoke and replace any exposed token. Avoid force pushes, DNS modifications and bypasses of the protected environment.

## Reviewer eligibility check

On 2026-12-28 the GitHub API reported PUBLIC visibility for cal-web and
the Free organization plan. [Environment rules](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
allow required reviewers in this combination. This check establishes
eligibility only. Recheck both before release, especially after visibility
changes. Keep production disabled until reviewer enforcement is verified.
