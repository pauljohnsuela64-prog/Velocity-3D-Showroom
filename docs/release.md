# VELOCITY release candidate

## Release notes

VELOCITY presents one licensed CarConcept in a static, browser-rendered showroom. The release packages the approved cinematic reveal, scroll chapters, inspection controls, exterior configuration, adaptive graphics, credited PNG photography and WebGL fallback. Phase 13 adds search and sharing metadata, a branded icon, a credited social preview and static hosting rules. The accepted model is 6,754,016 bytes with SHA-256 `bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52`. [Asset register](asset-licenses.md)

## Hosting decision

Official Vercel documentation reviewed December 5, 2026. Hobby is free for personal, noncommercial use. The owner must confirm the intended public use qualifies. A commercial dealership, paid client showcase or revenue-generating service needs a separately authorized hosting arrangement. The model license and the hosting agreement govern different permissions. [Hobby plan](https://vercel.com/docs/plans/hobby) · [Terms, section 4](https://vercel.com/legal/terms) · [Fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)

Hobby currently includes 100 GB of fast data transfer, 10 GB of fast origin transfer and one million CDN requests per billing period. Monitor usage after launch, especially cold downloads of the GLB. These allowances are shared with other usage on the account. The static build requires no functions, database or image-transformation service. [Vercel usage allowances](https://vercel.com/docs/plans/hobby)

## Candidate configuration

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
