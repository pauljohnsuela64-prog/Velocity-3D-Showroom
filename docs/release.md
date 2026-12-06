# VELOCITY v1.0.0

## Published release

VELOCITY v1.0.0 was published December 6, 2026, at 11:40:11 PM PHT from commit `7296b9e6519ee6c983d115e631e38c02b09a5bc8`. [Published release](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/releases/tag/v1.0.0) · [Live showroom](https://velocity-3d-showroom.vercel.app/)

[PR #16](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/pull/16) merged. [PR CI 47644066147](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/47644066147) passed. [Post-merge CI 47646569615](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/47646569615) initially failed the zero-idle-draw benchmark and passed on rerun. The cause of the initial failure remains unconfirmed.

The supplied final verification records 14 unit tests and 39 Playwright tests passed, local seating acceptance 8/8, production candidate acceptance 10/10 and final live acceptance 10/10. All three public asset checksums matched the candidate.

| Deployment | Vercel ID |
| --- | --- |
| Production | `dpl_DbaVzt7emYFdeqmsL54hREqRzNhY` |
| Previous rollback deployment | `dpl_J28RMKvqdLiA9UfDD6qhYWZt7ATM` |

## Release notes

VELOCITY presents one licensed CarConcept in a static, browser-rendered showroom. The release packages the approved cinematic reveal, scroll chapters, inspection controls, exterior configuration, adaptive graphics, credited PNG photography and WebGL fallback. Phase 13 adds search and sharing metadata, a branded icon, a credited social preview and static hosting rules. The pre-seating model was 6,754,016 bytes with SHA-256 `bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52`. [Asset register](asset-licenses.md)

## Hosting decision

Official Vercel documentation reviewed December 5, 2026. Hobby is free for personal, noncommercial use. The owner must confirm the intended public use qualifies. A commercial dealership, paid client showcase or revenue-generating service needs a separately authorized hosting arrangement. The model license and the hosting agreement govern different permissions. [Hobby plan](https://vercel.com/docs/plans/hobby) · [Terms, section 4](https://vercel.com/legal/terms) · [Fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)

Hobby currently includes 100 GB of fast data transfer, 10 GB of fast origin transfer and one million CDN requests per billing period. Monitor usage after launch, especially cold downloads of the GLB. These allowances are shared with other usage on the account. The static build requires no functions, database or image-transformation service. [Vercel usage allowances](https://vercel.com/docs/plans/hobby)

## Production configuration

Use the Vite preset at the repository root with Node 24.x, `npm ci`, `npm run build` and output directory `dist`. Supply the approved public HTTPS origin as the production build variable `SITE_ORIGIN`. Include only the origin, with no path, query or credentials. Changing domains requires a fresh build. The variable is public metadata. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Project configuration](../vercel.json)

Use a fresh checkout containing only the reviewed release files for any future authorized upload. Local workspace files outside Git can otherwise enter a CLI upload. The checked-in configuration disables Git-triggered deployments. Only Vite-generated, fingerprinted files belong in the immutable /assets/ namespace. HTML, the GLB, fallback, social card, icon and credits use revalidation so fixes can reach returning browsers. [Git deployment configuration](https://vercel.com/docs/project-configuration/git-configuration) · [Cache headers](https://vercel.com/docs/caching/cache-control-headers)

For an authorized release, record the reviewed Git SHA, intended hostname, owner, plan eligibility and any previous healthy production deployment ID. Confirm who controls domain assignment and automatic builds before publishing anything. A local build verifies the artifact. Production routing, TLS, cache behavior and crawler access need a live hostname. [Acceptance checklist](testing.md#phase-13-manual-acceptance)

## Rollback after a separately authorized launch

If the production URL serves broken scripts, the wrong model or credits, an unexpected redirect, or a CSP that prevents rendering or export, record the affected URL, response headers, candidate SHA and deployment ID. Pause promotion and seek the owner's authorization for rollback.

On Hobby, the dashboard's Instant Rollback can restore the previous eligible production deployment. Verify its ID and hostname before confirming. Recheck the page in a fresh browser, the GLB hash and credits, then inspect the headers and complete a PNG export. Vercel disables automatic production domain assignment after rollback. Promoting a corrected deployment re-enables it and needs a separate release decision. [Official rollback procedure and eligibility](https://vercel.com/docs/instant-rollback)

On a first launch there may be no previous production deployment. Withhold the production alias until preview acceptance. If a first release is already live and unusable, request authorization to remove public exposure or publish a corrected candidate. A local Git branch alone cannot restore a live site.

## Review evidence

The content security policy allows same-origin scripts, images and fetches. Inline style attributes support the existing transforms and swatches. The response also restricts framing, MIME sniffing, camera, microphone and geolocation. Local browser tests apply the configured headers while loading CarConcept, changing paint, exporting a PNG and displaying the fallback. The hosting checklist verifies that Vercel actually sends them. [Independent release review](reviews/phase-13.md)

An ordinary local build can use relative sharing assets. A configured production build writes absolute canonical and social URLs into the static HTML, and Vercel preview builds request exclusion from search indexes. The test origin in the Git Bash checklist is a fixture. Set the approved public origin before any authorized production build.
## v1.0.0 release evidence

Production deployment succeeded at https://velocity-3d-showroom.vercel.app/. The user reported all eight local and ten live manual acceptance checks passed. PR #14 merged at 9002d1125facfa06eb84a58f83ecc3c4e8767513. PR CI 47488407020 and post-merge CI 47488806652 passed.

User-supplied live HTTP evidence confirmed HTTP 200 for the homepage, GLB, favicon, social preview and hashed JavaScript. Canonical and Open Graph URLs point to production. Social metadata declares 1200 × 630. HTML has no noindex directive. JavaScript uses immutable caching for 31,536,000 seconds. CDN cache hits and expected security headers were confirmed. CC BY 4.0 vehicle credits are public. A nonexistent path returned HTTP 404.

At the earlier PR #14 verification, the live GLB was 6,754,016 bytes with SHA-256 bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52.

Independent social crawler testing was not performed. Physical GPU timings, device-specific measurements and hosting usage measurements were not supplied for this finalization. Historical software-rendered benchmarks retain their original scope. The published release record above identifies both deployments.

## GitHub release notes

### VELOCITY v1.0.0

Explore the [live showroom](https://velocity-3d-showroom.vercel.app/).

- Cinematic CarConcept reveal and reversible scroll story.
- Mouse, touch and keyboard inspection with zoom, presets and reset.
- Exterior paint and finish configuration with a synchronized summary.
- Adaptive graphics and manual quality selection with zero idle rendering.
- Photography mode with local PNG export and creator attribution.
- Responsive graphite-and-champagne design, reduced motion and WebGL fallback.
- Static SEO metadata, a credited social preview, caching and security headers.

All eight local and ten live manual acceptance checks passed. PR #14 and both CI checks passed. The accepted CarConcept retains its approved checksum and public CC BY 4.0 attribution. Independent social crawler testing and physical-device performance measurements are outside the supplied verification evidence.

[Published v1.0.0 release](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/releases/tag/v1.0.0)

Local finalization checks passed on December 5, 2026. Lint, strict TypeScript, 14 unit tests, production build and all 39 Playwright regression scenarios passed with two workers and the rerun exited with code 0. The existing studio bundle-size advisory remains. Version fields alone changed in the package manifests. These checks exercised a local production build.

Shutdown investigation on December 5, 2026 traced the earlier stall to Windows process termination under restricted execution. No Playwright browser processes remained; the runner waited for its shell-owned Vite preview. Playwright uses taskkill for Windows teardown. Terminating that verified stale preview tree succeeded with process-management permission. The full suite rerun with that permission passed 39/39 in 2.0 minutes and exited 0. No application, test assertions, timeouts or configuration changes were needed. Result file: test-results/v1-shutdown-verified/.last-run.json (ignored local evidence).

The final production asset sizes and SHA-256 values appear in the [asset register](asset-licenses.md#published-seating-correction).
