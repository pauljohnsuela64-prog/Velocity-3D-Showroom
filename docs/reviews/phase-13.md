# Phase 13 independent release review

Reviewed locally on December 5, 2026 against the accepted Phase 12 merge at `d7f18c3`. A separate Vite production build used the reserved `release-check.invalid` hostname as its canonical-origin fixture. Chromium served the files from loopback.

## Visual and accessibility checks

With reduced motion and DPR 1, the live showroom reached its ready state at both 1440 × 900 and 390 × 844. The new PNG screenshots matched the approved Phase 12 captures byte for byte. Visual inspection confirmed the front three-quarter view, champagne reflections, controls and typography in both compositions. Horizontal overflow was zero, Chromium reported no page errors, and the first Tab reached the skip link. Enter moved focus to the single main landmark. The document has one primary heading, an English language declaration and a descriptive page title. These are software-rendered viewport checks. [Identical desktop reference](phase-12/final-1440.png) · [Identical phone reference](phase-12/final-390.png)

The 1200 × 630 social image shows the full car, a distinct wordmark and visible creator, modification and license information. Its alternative text describes the paint, view and lighting. The favicon uses the double-slash brand mark. [Social preview](../../public/social-preview.png) · [Source and adaptation credit](../../public/models/CREDITS.txt)

## Code and configuration checks

The built HTML contains its description, absolute social-image URL and canonical URL before JavaScript runs. The independent build emitted nine public files comprising HTML, two JavaScript chunks, CSS, the favicon, social image, licensed GLB, fallback still and model credits. The built GLB matched the approved SHA-256 checksum. Scene code, camera ownership and photography code are outside the release diff.

The Vercel configuration selects a lockfile install, Vite build and static output. Git deployment is disabled. Cache rules reserve the year-long immutable lifetime for generated assets and revalidate stable paths. The security policy scopes executable code and network connections to the site and permits inline style attributes for the existing controls and animations. The configuration prevents framing. A future host check must inspect actual response headers on HTML, hashed assets and the GLB, then exercise loading, fallback and PNG downloads on the public origin. CDN routing, public metadata crawlers and actual hosting-plan suitability require human confirmation before marking the release live.
