# Progress

| Date | Phase | State | Evidence |
| --- | --- | --- | --- |
| 2026-11-26 | 0 · Project setup | Complete | GitHub PR #1 is merged at `5edff79`. Local `main` matched freshly fetched `origin/main` before Phase 1. |
| 2026-11-27 | 1 · Frontend foundation | Complete | PR #2 merged at `eed8945`. Clean local `main` matched freshly fetched `origin/main`. |
| 2026-11-27 | 2 · Visual design system | Complete | Verified PR #3 merged at `d7def7f`. Clean local main matched origin/main. |
| 2026-11-27 | 3 · 3D rendering engine | Complete | PR #4 merged at `8abca87`. Clean main matched origin/main. |
| 2026-11-28 | 4 · Cinematic hero | Complete | PR #5 merged at `d5485fe` and CI run 46108466687 passed. |
| 2026-11-28 | 5 · Scroll-driven experience | Complete | PR #6 merged at `98055cd` and CI run 46137168212 passed. |
| 2026-11-28 | 6 · Interactive showroom | Complete | PR #7 merged at `bf82827`, CI run 46231824726 passed, and the PR records eight passed manual checks. |
| 2026-11-29 | 7 · Vehicle configurator | Complete | PR #8 merged at `4553ac9`, CI run 46237065176 passed, and the PR records eight passed manual checks. |
| 2026-11-29 | 8 · Performance experience | Complete | PR #9 merged at `5462f0e`, CI run 46254320929 passed and the PR records eight passed manual checks. |
| 2026-11-30 | 9 · Photography mode | Complete | PR #10 merged at `8eda76f`, CI run 46356906637 passed and the PR records eight passed manual checks. |
| 2026-12-03 | 10 · Single-vehicle showroom consolidation | Complete | PR #11 merged at 6e81bd9. CI run 47103017144 succeeded and the PR records eight passed manual acceptance checks. |
| 2026-12-04 | 11 · Motion and visual polish | Complete | PR #12 merged at 0a3c161. CI run 47275315835 passed on the PR head and eight manual acceptance checks passed. |
| 2026-12-04 | 12 · Optimization and testing | Complete | PR #13 merged at d7f18c3. All eight human acceptance checks passed. |
| 2026-12-06 | 13 · Production release | Complete | Published v1.0.0. All three acceptance gates passed. |

## Phase 0 handoff

The starting tree was clean on `main` with README, LICENSE and .gitignore. Setup introduces documentation only. Application tests begin with the first executable phase. Asset intake begins when a cleared asset is needed.

Automated verification passed on 2026-11-26. A PowerShell check scanned all ten changed Markdown files for trailing whitespace, resolved all 24 relative links and compared the 14 numbered phase names in order. `git diff --check` passed. `git status --short --branch --untracked-files=all` showed the expected ten documentation changes on the setup branch.

An independent reviewer checked the scope, stack, roadmap, acceptance gates and Obsidian instructions. Content review passed. The requested follow-up was to record verification and review evidence here.

PR #1 merge and the user's authorization to begin Phase 1 close the setup phase.

## Phase 1 handoff

The Phase 1 shell uses the approved graphite and champagne direction. Tailwind is in Phase 1 per the updated scope. The Phase 2 design system and subsequent 3D and motion work remain scheduled on the roadmap.

On Windows with Node 24.17.0, a clean lockfile install from the local npm cache passed. Lint, strict type checking, the Vitest smoke test, the production build and the Playwright Chromium smoke test passed. The browser test exercised 320 px layout and keyboard focus. The first browser run left a preview process holding a native module open. After stopping the run and reinstalling, verification passed with Playwright launching Vite directly. The GitHub Actions workflow awaits publication for its first hosted run.

Independent review passed with no blocking findings. The reviewer checked the shell, toolchain, tests, CI and lockfile entries for Ubuntu.

PR #2 merge and the user's authorization to begin Phase 2 close the foundation phase.

## Phase 2 handoff

The wordmark and studio panel use original CSS and system fonts. The shell adds shared containers, section headings and solid and outline links. No package changes were required.

On 2026-11-27, lint, strict type checking, two Vitest tests, the production build, six Playwright Chromium tests and `git diff --check` passed. Browser screenshots covered 320, 768, 1024, 1440 and 1920 px. The browser tests checked overflow, keyboard focus and reduced-motion behavior. Muted body text measures 8.84:1 against studio black, and the outline control border measures 3.43:1 against graphite.

Independent review flagged potential headline overlap at the desktop breakpoint. The heading now scales with its column, with browser checks for clearance at 1024, 1440 and 1920 px. PR #3 and the user's authorization to begin Phase 3 close the design phase.

For future entries include the phase scope, changed behavior, automated commands and results, reviewer and finding disposition, manual tester and device, blockers and next authorized action.

## Phase 3 handoff

Lint, strict type checking, four unit tests, the production build and nine Chromium tests passed. Tests cover five viewport widths, missing GLB, unavailable WebGL2 and context loss. Independent code review checked cancellation, disposal and framing. Visual review caught glowing wheels after emissive maps were removed. The corrected material reflects studio lighting, and the fallback still uses the corrected render.

One Windows Chromium run at 1440 × 900 with ANGLE SwiftShader and a 735 × 551 drawing buffer reached ready in 4.61 seconds, including a 111 ms localhost model request. Instrumentation counted 502 startup draw calls and zero additional draws over a settled 500 ms window. These measurements cover software rendering and local delivery. Physical mobile GPU and network measurements remain open.

The vehicle is 6,754,016 bytes and its WebP still is 26,624 bytes. The lazy renderer chunk is approximately 860 kB minified or 234 kB gzipped and triggers Vite's default size advisory. The derivative omits textured tire tread, baked occlusion and paint microflakes. PR #4 and authorization for Phase 4 close the renderer phase.

## Phase 4 handoff

The typography entrance settles in 740 ms and the camera and reflections settle over 1.45 s from the first rendered vehicle frame. Independent desktop and phone visual review passed. Code review identified keyboard focus loss and delayed playback after navigation. The stage now preserves focus and remembers navigation while the GLB loads.

Lint, strict type checking, four unit tests, the production build and twelve Chromium tests passed. The final 1440 × 900 Windows SwiftShader run used a 735 × 551 drawing buffer. Navigation to settled took 4.063 s, including a 73 ms local model request and 1.498 s observed reveal. The test counted 1,382 startup and reveal draw calls and zero further draws during 500 ms idle. Physical phone GPU timing remains unmeasured. The lazy renderer still exceeds Vite's 500 kB minified chunk advisory (234 kB gzipped). PR #5 and authorization for Phase 5 close the hero phase.

## PR #5 CI investigation

Run 46019058137 used two Playwright workers. The failed test observed loading twice and revealing twelve times before the overall 30 s test deadline. Reaching revealing requires a rendered scene frame. The asset and renderer had therefore started successfully. The assertion's 30 s allowance also shares the overall test budget with page setup.

On the original implementation, a single local SwiftShader worker with 750 ms frame gaps stayed in revealing through fifteen assertion polls over six seconds. GSAP 3.15.1 smooths gaps above 500 ms to 33 ms of tween time. Repeated gaps delayed the completion callback and kept requesting scene frames. Concurrent software rendering can create contention. The hosted log contains no frame timings to establish its exact contribution.

The reveal now seeks a paused GSAP tween using elapsed monotonic time from the first rendered vehicle frame. Each available frame applies the same easing, camera and lighting values and invalidates the demand renderer. Skip seeks the endpoint, and completion or teardown cancels the pending frame. Four repetitions each of the original test and the slow-frame regression passed with two workers and the existing timeouts. Independent review checked callback delivery, teardown and idle behavior.

Manual retest: preview the production build with reduced motion off, apply CPU throttling and reload. Check that the reveal settles, keeps the final framing and stops drawing. Repeat with keyboard Skip reveal, reduced motion and simulated context loss using the Phase 4 and Phase 3 acceptance checklists. Hosted confirmation passed in CI run 46108466687.

Final verification started the shot clock on the first browser frame after initial GPU submission. Playwright virtual time holds the two interruption tests between focus and input so that Enter cannot follow the credits link after natural completion. The natural, sparse-frame, skip and reduced-motion checks passed three repetitions each with two workers (12/12). Lint, strict type checking, four unit tests, the production build, all thirteen browser tests and the whitespace check passed. The final SwiftShader sample recorded 1.666 seconds from revealing to ready and zero draws during the settled 500 ms interval. Independent review passed on the final changes.

## Phase 5 handoff

Native scrolling now moves the single CarConcept stage through overview, near-side front wheel and headlamp views. The detail bounds come from the model's wheel and lamp meshes. Chapter navigation retains the latest scroll position during loading. Entering the story settles the hero before scroll takes ownership. Reduced motion restores the overview and unpins the stage.

Independent code and visual review checked desktop wheel and lamp framing, mobile wheel framing, readable chapter text and credits. Review prompted extra scroll clearance for mobile keyboard links. Browser verification also caught a direct fragment landing before React mounted the chapter. Initial chapter positioning now runs after mount. The reduced-motion test waits for the restored camera matrix to reach WebGL before checking the static view.

Lint, strict type checking, five unit tests, the production build, sixteen Playwright tests and whitespace checks passed. Four timing-sensitive browser cases passed three repetitions each with two workers. Tests inspect actual camera matrix uploads, reversal, resize, a slow deep link, active hero handoff, sparse frames and idle drawing.

A 1440 by 900 Windows Chromium SwiftShader run with three concurrent workers recorded 5.731 seconds to the settled hero, including a 44 ms localhost GLB request and 1.526 seconds of reveal. The 735 by 551 drawing buffer registered zero new draws during 500 ms of hero rest. The detail test also observed zero indexed draws over 500 ms after scrolling and resizing. These samples cover software rendering. Physical mobile GPU and touch testing remain open. The lazy renderer is 235.11 kB gzipped and still triggers Vite's chunk size advisory.

[PR #6](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/pull/6) records eight passed manual acceptance checks and independent review. The merge, successful CI and authorization for Phase 6 close Phase 5.

## Phase 6 handoff

Inspection reuses the CarConcept canvas. Horizontal dragging and keyboard steps rotate the vehicle through 360 degrees. Three exterior presets and two model-derived detail views share bounded zoom and reset. Exit, chapter navigation and story movement return camera ownership to the story.

Independent review caught a mobile toolbar obscuring the near wheel, insufficient hotspot hit areas and incorrect zoom and fallback assertions. Final visual review at 390 by 844 and 1440 by 900 confirmed the wrapped toolbar clears the vehicle. Hotspots have 44 px targets. Browser tests check GPU projection uploads for zoom and view matrices for rotation.

Lint, strict TypeScript, five unit tests, production build and all eighteen Playwright tests passed. A two-worker Chromium SwiftShader run measured 4.168 seconds from navigation to ready, including a 1.738-second reveal and 87 ms local model request. The 735 by 551 buffer registered zero additional draws over 500 ms idle. The inspection test separately observed zero indexed draws over 500 ms after dragging. The lazy renderer is 236.26 kB gzipped and exceeds Vite's minified chunk advisory. Physical phone GPU timing and human acceptance remain pending. Follow the [manual checks](testing.md#phase-6-manual-acceptance).

Six timing-sensitive browser cases passed three repetitions each with two workers (18/18), covering sparse frames, reveal interruptions, touch scrolling and inspection controls.

## PR #7 CI investigation

[Actions run 46230646908](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/46230646908) passed 17 of 18 browser tests with two workers. The visitor test reached the real mouse release before its overall 30-second deadline expired inside the view-matrix poll. Loading, a full keyboard rotation, a hotspot, five presets, zoom limits and reset had already consumed part of that deadline. The log contains no pointer target, matrix samples or per-action timings.

Two concurrent local Chromium/SwiftShader runs with 6x CPU throttling reached the drag after 12.30 and 12.36 seconds. Both hit the canvas while inspection owned the camera, uploaded a changed view matrix, drew and returned to idle. With the same throttling and a diagnostic 21-second model delay, both original tests exhausted the shared deadline earlier, during the full-turn check. With 22x CPU throttling alone both timed out during entry. These experiments reproduce deadline exhaustion at different steps. The hosted worker contention and exact frame timing remain unmeasured.

Three focused tests now cover keyboard rotation and presets, bounded zoom and reset, and a real mouse drag after reset followed by idle rendering. The drag test checks ownership and browser hit testing before pressing the mouse. Reset also verifies the original WebGL projection. Independent review confirmed preservation of the original assertions and timeout settings. Four repetitions of each revised case passed with two workers (12/12).

Manual retest pending: with reduced motion enabled on desktop, enter inspection, rotate once, reset, then drag horizontally across the vehicle. Verify rotation and inspect a performance trace for idle drawing after release. Check the wheel and lamp, both zoom limits, keyboard Home and Escape. On a phone, verify horizontal orbit and vertical page scroll. The hosted result for this local fix requires human publication.
Final local verification passed lint, strict TypeScript, all five unit tests, the production build, all 20 browser tests with two workers (45.3 seconds), and the whitespace check.

## Phase 7 handoff

PR #7 merged at bf82827 and CI run 46231824726 passed. The PR records eight passed manual checks for Phase 6. Clean main matched freshly fetched origin/main before the configurator branch was created.

The configurator supports three primary body colors and two finishes. Seven CarConcept meshes share the primary physical paint material. The darker secondary paint, glass, lighting, wheels and cabin keep their source materials. The single working copy is reused across selections and disposed on teardown. Reset restores the original material object and factory finish. The configuration is local to the page session. When WebGL or the model is unavailable the factory still remains labeled, and visitors can continue using the summary.

Lint, strict TypeScript, seven unit tests, the production build, all 23 Playwright tests with two workers, and the whitespace check passed. Browser verification sampled the WebGL drawing buffer to distinguish paint and roughness changes at a fixed view and verify exact restoration after reset. Invalid IDs, isolation, cleanup, fallback, keyboard navigation, layout and idle drawing were checked. Independent code and visual review covered the material mapping, the 1440 px blue/satin layout and the 320 px fallback. Review prompted a correction to the phase table and use of the drawing buffer for reset verification.

On Windows Chromium with SwiftShader, a 735 by 551 buffer settled in 5.107 s including a 48 ms local model request and 1.698 s reveal. After a paint change the idle test counted zero additional indexed draws in 500 ms. The GLB remains 6,754,016 bytes and the lazy studio bundle is 236.40 kB gzipped. The build retains the existing minified chunk advisory. Physical GPU timing and human acceptance are pending. See the [Phase 7 manual checklist](testing.md#phase-7-manual-acceptance).

## Phase 8 handoff

Clean main matched freshly fetched origin/main at 4553ac9 before the Phase 8 branch was created. PR #8 records eight passed manual checks for Phase 7 and CI run 46237065176 passed.

The same Windows Chromium/ANGLE SwiftShader benchmark ran against the Phase 7 and Phase 8 production builds. Each sample used one Playwright worker, a 1440 by 900 viewport at device DPR 1, reduced motion, and 36 rotation commands issued on successive animation callbacks. Timing measures browser frame spacing during interaction. Draw counts include indexed and non-indexed WebGL submissions. The benchmark counts idle submissions for another 500 ms after the final frame.

| Measure | Phase 7 | Phase 8 Auto |
| --- | ---: | ---: |
| Final drawing buffer | 735 by 551 | 477 by 358 |
| Median / p95 active frame spacing | 383.4 / 483.3 ms | 266.7 / 366.6 ms |
| Orbit draw calls | 7,920 | 4,282 |
| Idle draw calls | 0 | 0 |
| Final shadow target dimensions | 1024 square | 256 square |
| App / lazy studio gzip | 120.41 / 236.40 kB | 120.80 / 236.73 kB |

Auto ended at Economy. The final drawing buffer contains 170,766 pixels versus 404,985 at baseline; the final shadow target covers 65,536 versus 1,048,576 texels per attachment. These are allocation dimensions, not measured VRAM bytes. The same model, geometry and environment remain resident. Lower buffer resolution and reuse of the static shadow both affect this comparison. Results are individual software-renderer runs; physical GPU timing, total VRAM and battery use remain unmeasured.

Independent code and visual review checked the graphics control at 1440 and 320 px. Review led to a 44 px target, extra mobile anchor clearance and a deterministic slow-submission test. Human acceptance is pending. See the [Phase 8 manual checks](testing.md#phase-8-manual-acceptance).
Final verification passed lint, strict TypeScript, nine unit tests, the production build, all 27 Playwright tests with two workers, and the whitespace check. Browser checks include constrained Auto, manual override, buffer resizing, 256 and 512 square shadow passes, hidden-document suspension and resume, and context-loss fallback. The existing lazy-chunk size advisory remains.

## PR #9 CI investigation

[CI run 46252775554](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/46252775554) ran two workers. Auto had already reduced the canvas width and the test had selected manual High. Playwright exhausted the overall 30-second deadline inside the second eight-step orbit, before checking its final width. Each rotation updates the camera, invalidates the demand renderer and awaits a browser frame. The test arms one 55 ms stall on the next indexed draw per step. Manual High suppresses the adaptive timing probe while still rendering each requested camera update at full resolution. Model setup and both rendered workloads shared the deadline.

Two local Windows Chromium/SwiftShader workers reproduced the same stack with a diagnostic increase in the per-submission stall from 55 to 1,650 ms. Both reached the High selection about 19.9 s after navigation and expired during the second orbit. The hosted log gives no per-frame timings to quantify the runner's GPU or worker contention. Under the same amplified delay, the two independent scenarios passed in 23.9 s overall. The diagnostic file was removed.

Each test now starts a fresh page and runs one eight-step orbit with the original 55 ms draw stimulus. The Auto case checks a smaller drawing buffer and the selected Auto mode. The manual case starts Auto at Balanced, confirms the smaller buffer, selects High and checks full width and manual mode after the orbit. Independent review confirmed the original assertions, load, deadlines and production behavior. Both scenarios passed four repetitions each with two workers.

Manual retest pending: open the production preview, enter inspection with Auto and rotate under sustained load. After Auto drops a level, select High and continue rotating. Confirm that High holds, the paint and view remain intact, and a performance trace shows no new draws after releasing the controls. Hosted confirmation requires human publication.
Final verification passed lint, strict TypeScript, all nine unit tests, the production build, all 28 Playwright tests with two workers, and the whitespace check. The orbit benchmark observed zero additional draw calls over 500 ms idle.

## Phase 9 handoff

Clean main matched origin/main at 5462f0e before creating feat/phase-9-photography. PR #9 records eight passed manual checks; CI run 46254320929 succeeded on the Phase 8 changes.

Photography opens within live inspection. Camera adjustments apply to a copy of the inspection pose, and Escape returns to that pose. The centered composition offers three aspect ratios and optional thirds. The same WebGL renderer draws the configured vehicle at the output dimensions. PNGs carry a visible attribution strip and the complete local creator, source, license and modification notice in the Description metadata. The export button is unavailable in fallback. A failed credit request prevents download.

Independent visual review found the initial phone crop enlarged the small interactive buffer and the preview omitted the space covered by credits. The final capture uses a cropped camera projection at native export resolution and shows the credit area in the preview. Final independent code and visual review passed on both the phone and desktop compositions.

Three two-worker repetitions per ratio passed on Windows Chromium/SwiftShader, using Atlantic blue, Satin, High graphics and reduced motion. The measured interval begins before clicking Export PNG and ends after saving the local download. File sizes depend on the composition.

| Ratio | PNG dimensions | PNG bytes | Measured time |
| --- | --- | ---: | --- |
| 3:2 | 1200 by 800 | 448,646 | 1.30 to 2.66 s |
| Square | 1200 by 1200 | 776,834 | 1.37 to 1.81 s |
| 16:9 | 1200 by 675 | 441,306 | 1.20 to 1.61 s |

Each capture restored the interactive buffer (735 by 551 on desktop, 286 by 160 at phone width) and registered zero additional indexed draws over 500 ms at rest. The largest output is 1.44 megapixels. Shadow detail follows the active graphics setting. Physical-phone download behavior, hardware GPU timing and color-managed displays remain manual checks. Human acceptance is pending; follow the [Phase 9 checklist](testing.md#phase-9-manual-acceptance).
Final lint, strict TypeScript, all 14 unit tests, production build, all 35 Playwright tests with two workers and whitespace checks passed. Tests included held-encode cancellation on Escape and context loss, missing-credit failure, pose restoration and nonpersistent WebGL drawing buffers. The lazy studio bundle is 237.78 kB gzipped and retains the existing Vite chunk advisory.

## Historical Phase 10 collection trials

PR #10 merged at 8eda76f, CI run 46356906637 succeeded, and the PR records eight passed manual checks for Phase 9. Clean main matched the fetched merge before the collection branch was created.

Touring adapts the generic four-door sedan in Kenney Car Kit 3.1. Its CC0 terms cover modification, redistribution, commercial display and image export. Review of the source and derivative found no manufacturer logos or branded lettering. The application uses a voluntary text credit and the selected model's own PNG notice. The [asset record](asset-licenses.md#archived-phase-10-touring-clearance-2026-11-30) includes the publisher license, dated evidence and shipped GLB hash.

| Asset | CarConcept | Touring |
| --- | ---: | ---: |
| GLB transfer bytes | 6,754,016 | 70,964 |
| Triangles | 213,195 | 2,032 |
| Live WebGL buffers observed after a switch | 326 | 47 |
| Selection to ready, local browser test | 1.236 to 1.640 s | 0.260 to 0.396 s |

Measurements use Windows Chromium/SwiftShader at 1440 by 900, High quality, reduced motion, local production preview and two workers. Times include Playwright selection and readiness polling. Across three instrumented runs one WebGL context served the entire collection. Revisited vehicles returned to their earlier buffer counts, obsolete buffers were deleted, each swap produced new offscreen shadow draws and all three runs observed zero indexed draws during 500 ms at rest. These measurements do not estimate VRAM or physical-phone performance.

Independent code, visual and asset-license review prompted a tighter Touring headlamp shot, a more distinct amber lens and a matching regenerated factory WebP (14,326 bytes). Final review verified the asset hash, fallback, photo credits and resource lifecycle. Touring intentionally retains the source's low-poly geometry; seven source triangles have zero area. The production studio chunk is 237.98 kB gzipped and retains Vite's existing minified-size advisory. Timing-sensitive switch, reveal, cleanup and photography checks passed three repetitions each with two workers (12/12). Human acceptance remains open. Follow the [Phase 10 checklist](testing.md#phase-10-manual-acceptance).

Full-suite verification exposed a reveal that could stop one millisecond early. GSAP rounded the eased camera value to 1 before its completion callback ran. The frame loop now checks the timeline's actual progress. Independent follow-up review found no outstanding issues. Lint, strict TypeScript, 15 unit tests, production build and all 43 Playwright scenarios passed. All eight collection scenarios also passed three times each with two workers (24/24), including the new endpoint regression.

On 2026-12-01, all three requested Innerscene candidates underwent original-file inspection and isolated comparison under the production studio lighting. Each GLB contains Innerscene's CC0 dedication. All three failed visual review at the wheel or headlamp. Touring remains the rejected provisional asset and Phase 10 remains open. Lint, strict TypeScript, 15 unit tests, production build and the 43-scenario Playwright suite with two workers passed on the existing collection. [Research record](replacement-research.md) · [Showroom comparisons](reviews/phase-10-innerscene/README.md)
Independent review inspected all twelve captures, agreed with all three rejections and verified the candidates were absent from the application and production model directories.

The 2026-12-01 mid-engine improvement experiment completed two Blender and showroom iterations. The final wheel and optics improved, but independent visual review rejected the surface-mounted lens fit and visible body-color breakthrough. Independent license review verified original Innerscene provenance and the absence of CarConcept donor components. The candidate is available for human comparison only. Phase 10 stays open. Lint, type checking, 15 unit tests, production build, 43 production browser tests and both final comparison capture tests passed. [Experiment record](replacement-research.md#focused-mid-engine-improvement-experiment-2026-12-01) · [Before and after](reviews/phase-10-mid-engine-experiment/comparison.png)
On 2026-12-03 the final headlamp experiment stopped after independent visual rejection. The approved wheel geometry was preserved. Lint, strict TypeScript, 15 unit tests, production build, the 43-test production browser suite and both capture tests passed. The experimental geometry gate failed. Touring remains provisional and Phase 10 remains open. [Final visual and geometry record](reviews/phase-10-recessed-headlamp/README.md)
The subsequent CarConcept-derived Grand Touring experiment stopped after independent visual rejection. Its wheel assemblies and integrated lights retained their shape, but the side surfaces and arches lost quality and the rear remained too similar to CarConcept. The deterministic Blender rebuild, three capture checks and production verification passed. The donor hash remained unchanged. Phase 10 remains open. [Review and ten showroom captures](reviews/phase-10-grand-touring/README.md)

## Phase 10 final handoff — approved single-vehicle scope

The human approved CarConcept as the sole production vehicle and discontinued collection development. The selector, vehicle registry, per-model configuration, switching lifecycle and Touring production assets were removed. Prior candidate research, comparison screenshots, modification notices and license evidence remain archived. Historical multi-vehicle capture instructions describe the retired prototype.

The single studio retains lazy loading, abort and context-loss handling, the elapsed-time reveal and its timeline-endpoint regression, reversible scroll chapters, inspection, configuration, adaptive graphics and credited PNG export. Cleanup disposes shared geometry once. The packaged CarConcept SHA-256 still matches its Phase 3 license record.

Lint, strict TypeScript, 14 unit tests, the production build and 36 Playwright tests with two workers passed. Vite retains the existing studio chunk size advisory. Independent code and visual review passed on the production build, including desktop configured paint, mobile fallback and a credited 3:2 PNG. PR #11 records eight passed manual checks. The merge and successful CI close Phase 10.

## Phase 11 motion and visual polish

The hero title settles at 680 ms, while the vehicle still begins its 1.45 s reveal on the first rendered frame. The wheel and lamp chapters now follow a shallow curved camera path. A darker floor and rotated studio reflection define the roof and fenders. The fallback was recaptured from the lit CarConcept. The paint swatch doubles as the native radio, and photography gives Export PNG a distinct primary action.

Independent code review checked camera ownership, exact shot endpoints, timeline cleanup, forced colors and demand rendering. Independent visual and motion review compared settled desktop and phone screenshots and decoded recordings of forward and reverse travel. A 320 × 568 keyboard retest exposed a sticky photography toolbar covering the focused Champagne swatch. The mobile stage now releases pinning during inspection and configurator focus. The regression checks the actual element under the focused swatch.

The [comparison gallery](reviews/phase-11/README.md) records the software renderer, drawing buffers and reveal measurements. Vite retains its studio chunk size advisory. Physical GPU performance and final art direction remain for [human acceptance](testing.md#phase-11-manual-acceptance).

**Proposed learning note.** Compute a camera pose from the current scroll position. A curved offset that reaches zero at each end adds movement between shots while preserving the exact framing when a visitor scrolls back. For keyboard controls near a sticky panel, test which element is under the focused control as well as which element owns focus.

Local verification on 2026-12-04 passed lint, strict TypeScript, 14 unit tests, the production build and all 37 Chromium tests with two workers. Ten timing-sensitive scenarios passed three times each with two workers (30/30). The software-rendered orbit benchmark returned to zero idle draws. PR #12 subsequently recorded eight passed manual checks and closed Phase 11.

## Phase 12 optimization and testing

The starting point was clean main at 0a3c161. PR #12 records eight passed human checks and CI run 47275315835 succeeded at the PR head. The original production build was frozen before source changes. The [benchmark report](reviews/phase-12/README.md) compares three cold browser contexts per viewport per build.

The studio generated its reflection texture locally but bundled a loader capable of decoding external environment files. Assigning the same texture and rotation directly to the Three.js scene removes the unused loader. Teardown clears the scene reference before the owning render target is disposed. Changing paint or resizing after context loss is now covered by a regression that checks the canvas has been removed and WebGL drawing has stopped.

The studio saved 22,687 gzip bytes. The settled before-and-after screenshots matched byte for byte at both tested viewports. The 6,754,016-byte CarConcept GLB still matches the hash in the asset register. The remaining 805 kB minified studio chunk contains the lazy-loaded rendering engine. The measured gain comes from shipping less executable code. The Vite advisory remains visible.

The original lockfile contained cross-spawn 7.0.6, flagged for Windows command and argument injection. Removing Drei and updating the lockfile leaves cross-spawn 7.1.2 under ESLint. Both the full and production npm audits returned zero known vulnerabilities on December 4, 2026. [Command advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) and [argument advisory](https://github.com/advisories/GHSA-m6qr-m48x-3xhh).

**Proposed learning note.** Measure what a helper imports as well as what the application calls. A generated texture can go straight onto the scene. Comparing transferred bytes, rendered images and idle draw counts separately shows whether the saving came at a visual or runtime cost.

Clean lockfile installation, lint, strict TypeScript, 14 unit tests and the production build passed. All 37 Chromium tests passed with two workers on the final skip-link build. Thirteen timing-sensitive scenarios also passed twice each with two workers on the renderer change before the final keyboard correction. The [independent browser review](reviews/phase-12/compatibility.md) identified and verified a WebKit keyboard fix, then passed production smoke checks in Chromium, Chrome, Edge, Firefox and WebKit on Windows.

The user confirmed all eight Phase 12 manual acceptance checks passed and reported no additional limitations. The performance record retains its original test conditions.

## Phase 13 local release preparation

PR #13 merged at `d7f18c31fdab7172551bf357a250761ac58c2a33`. PR CI run 47348264795 succeeded at its head and post-merge run 47349136609 succeeded at the merge. Clean main was synchronized before creating the local release branch.

On December 5, 2026, clean installation, lint, strict TypeScript, 14 unit tests, production build and 39 Playwright tests with two workers passed. Full and production-only npm audits reported zero known vulnerabilities. Five metadata build cases covered local, preview, valid production, missing production origin and malformed origin. The packaged model passed its SHA-256 integrity check. Vite retains its previously investigated studio chunk advisory.

Independent code, visual, accessibility and configuration reviews found no blocking local issue. The user subsequently confirmed eight local and ten live acceptance checks passed. The hosted domain, effective CDN behavior, search and social crawlers, plan eligibility and production rollback target require the owner's release decision and live checks. [Review evidence](reviews/phase-13.md) · [Release notes and rollback](release.md) · [Acceptance checklist](testing.md#phase-13-manual-acceptance)

**Proposed learning note.** A hashed filename changes when its contents change, so browsers can cache it for a year. A stable address such as the model URL needs revalidation. Browser tests can prove the application works under a proposed header policy, while a request to the real host proves which policy visitors actually receive.
## v1.0.0 release evidence

Production deployment succeeded at https://velocity-3d-showroom.vercel.app/. The user reported all eight local and ten live manual acceptance checks passed. PR #14 merged at 9002d1125facfa06eb84a58f83ecc3c4e8767513. PR CI 47488407020 and post-merge CI 47488806652 passed.

User-supplied live HTTP evidence confirmed HTTP 200 for the homepage, GLB, favicon, social preview and hashed JavaScript. Canonical and Open Graph URLs point to production. Social metadata declares 1200 × 630. HTML has no noindex directive. JavaScript uses immutable caching for 31,536,000 seconds. CDN cache hits and expected security headers were confirmed. CC BY 4.0 vehicle credits are public. A nonexistent path returned HTTP 404.

The live GLB was 6,754,016 bytes with SHA-256 bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52.

Independent social crawler testing was not performed. Physical GPU timings, device-specific measurements and hosting usage measurements were not supplied for this finalization. Historical software-rendered benchmarks retain their original scope. The December 6 release record below identifies both deployments.

Proposed learning summary. Keep user-reported live acceptance, local automated verification and unavailable measurements explicit in a release record. A version-only manifest update should leave every dependency entry unchanged.

Local v1.0.0 finalization verification passed on December 5, 2026. Lint, strict TypeScript, 14 unit tests, production build and 39 Playwright scenarios passed with two workers and the rerun exited with code 0. The build retains the existing studio chunk-size advisory. Dependency entries and application source/assets are unchanged. This entry records the December 5 local checks.

Shutdown investigation on December 5, 2026 traced the earlier stall to Windows process termination under restricted execution. No Playwright browser processes remained; the runner waited for its shell-owned Vite preview. Playwright uses taskkill for Windows teardown. Terminating that verified stale preview tree succeeded with process-management permission. The full suite rerun with that permission passed 39/39 in 2.0 minutes and exited 0. No application, test assertions, timeouts or configuration changes were needed. Result file: test-results/v1-shutdown-verified/.last-run.json (ignored local evidence).

## CarConcept seating correction

Compared the released model with the licensed source, retained the center driver and staggered the mirrored passengers. Updated credits, fallback and social artwork. Independent visual review passed for the final four-angle comparison. Non-seat geometry buffers, material definitions and scene node transforms matched the release. Lint, strict TypeScript, 14 unit tests, the production build and 39 Playwright scenarios with two workers passed. Playwright exited 0. Review the [comparison gallery](reviews/seats/README.md) for the accepted seating layout.

## Phase 13 closeout

VELOCITY v1.0.0 was published December 6, 2026, at 11:40:11 PM PHT from commit `7296b9e6519ee6c983d115e631e38c02b09a5bc8`. [Published release](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/releases/tag/v1.0.0) · [Live showroom](https://velocity-3d-showroom.vercel.app/)

[PR #16](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/pull/16) merged. [PR CI 47644066147](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/47644066147) passed. [Post-merge CI 47646569615](https://github.com/pauljohnsuela64-prog/Velocity-3D-Showroom/actions/runs/47646569615) initially failed the zero-idle-draw benchmark and passed on rerun. The cause of the initial failure remains unconfirmed.

The supplied final verification records 14 unit tests and 39 Playwright tests passed, local seating acceptance 8/8, production candidate acceptance 10/10 and final live acceptance 10/10. All three public asset checksums matched the candidate.

| Deployment | Vercel ID |
| --- | --- |
| Production | `dpl_DbaVzt7emYFdeqmsL54hREqRzNhY` |
| Previous rollback deployment | `dpl_J28RMKvqdLiA9UfDD6qhYWZt7ATM` |

All 14 roadmap phases (0?13) are complete.
