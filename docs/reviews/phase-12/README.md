# Phase 12 performance review

The studio creates its own reflection texture from a local Three.js room. Assigning that texture and its orientation directly to the scene removed a generic environment component and its unused loader paths. The compiled studio saved 64,377 bytes (7.4%) and 22,687 gzip bytes (9.5%). Vite transformed 72 modules versus 363. The existing lazy boundary keeps the studio off the initial shell's synchronous import path. The 805 kB studio still exceeds Vite's 500 kB advisory. Three.js, the scene renderer and the GLB loader are needed when the studio opens. Splitting that same code across extra requests solely to clear the advisory would not reduce the measured transfer.

## Method

The reference production build was frozen from clean merge 0a3c161 before source edits. The same harness served the builds in separate sequential runs with Vite preview over Windows loopback. Chromium 159.0.8154.6 reported ANGLE Vulkan SwiftShader. Each build received three fresh browser contexts per viewport in alternating desktop/phone order. The emulator used 1440 × 900 or 390 × 844, DPR 1, normal motion and no artificial CPU/network throttling. Startup used Auto graphics. After ready, the harness entered inspection, selected Balanced, rotated 12 steps with animation-frame pacing and counted WebGL calls during a final 500 ms rest. It then requested context loss, checked for the lost state and waited for the canvas to detach. One Chromium process served all six contexts in each build, so OS and driver caches may be warm. [Measurement script](../../../scripts/measure-showroom.mjs) · [Baseline observations](baseline.json) · [Final observations](final.json)

## Delivery and rendering

| Measure | Phase 11 baseline | Phase 12 |
| --- | ---: | ---: |
| Entry JS, raw / gzip bytes | 356,306 / 121,690 | 356,317 / 121,692 |
| CSS, raw / gzip bytes | 19,369 / 4,992 | 19,396 / 4,997 |
| Deferred studio JS, raw / gzip bytes | 869,475 / 237,839 | 805,098 / 215,152 |
| Total through ready, Chromium transfer bytes | 7,120,464 | 7,097,784 |
| Five resources through ready, encoded body bytes | 7,118,964 | 7,096,284 |
| CarConcept GLB, bytes | 6,754,016 | 6,754,016 |
| Desktop first contentful paint, median ms | 388 | 248 |
| Phone viewport first contentful paint, median ms | 300 | 196 |
| Desktop navigation to ready, median ms (range) | 3,928 (3,743–4,192) | 3,207 (3,104–3,233) |
| Phone viewport navigation to ready, median ms (range) | 4,622 (3,315–6,047) | 3,131 (2,991–3,346) |
| Desktop active frame interval p50 / p95, ms | 333 / 400 | 300 / 367 |
| Phone viewport active frame interval p50 / p95, ms | 233 / 283 | 217 / 250 |
| Balanced drawing buffer, desktop / phone | 625 × 468 / 296 × 166 | 625 × 468 / 296 × 166 |
| WebGL draw submissions per 12 orbit steps | 1,356 | 1,356 |
| Draw submissions during 500 ms rest | 0 | 0 |

Transfer is the sum of Chromium Resource Timing transferSize across the document, entry JS, CSS, studio JS and GLB. Encoded sizes measure bodies after transfer compression. Chromium accounted for 300 additional bytes per response. The GLB contributed about 95% of bytes through ready. It remains the approved showroom asset. Timing percentiles use the nearest rank over 36 animation-frame intervals per build and viewport. Those intervals include input scheduling and renderer work. They cannot isolate GPU execution time. The reliable gain here is the smaller delivered studio. Three trials per viewport on loopback with software rendering cannot establish a speedup on visitors' machines.

## Resource lifecycle

Each trial produced the same counts below. The columns count successful WebGL object creations and explicit deletion calls for distinct handles in the page, including transient setup objects. Counts after loss were sampled as soon as the canvas detached.

| WebGL handle | Created | Explicit deletes before loss | Explicit deletes by canvas detachment |
| --- | ---: | ---: | ---: |
| Buffer | 333 | 7 | 332 |
| Texture | 11 | 3 | 7 |
| Framebuffer | 47 | 7 | 44 |
| Renderbuffer | 6 | 6 | 6 |
| Program | 12 | 6 | 10 |
| Vertex array | 226 | 6 | 226 |

These probes track JavaScript API calls. Context loss invalidates remaining handles, while driver reclamation and deferred cleanup can occur after canvas detachment. Exact GPU memory, driver timing, physical-phone thermals, battery draw and performance on a remote production network were unavailable. Use the manual acceptance pass for physical GPU evidence.

## Visual evidence

The settled desktop PNGs are byte-identical before and after, as are the phone viewport PNGs. The camera, output size, materials, shadow and approved lighting were exercised together. [Desktop before](baseline-desktop.png) · [Desktop after](final-desktop.png) · [Phone before](baseline-phone.png) · [Phone after](final-phone.png)

Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan's public-domain Free Concept Car 004. The screenshots show the VELOCITY adaptation with simplified textures, marks removed, adjusted solid materials and project studio lighting. [Source, full modification notice and CC BY 4.0 license](../../../public/models/CREDITS.txt)

## Repeat in Git Bash

From the Phase 12 checkout, with the lockfile dependencies and Playwright Chromium installed, the following commands build the Phase 11 source in an ignored directory. Use an unused directory for each comparison. Run the two measurements sequentially and keep other browser benchmarks idle.

~~~bash
mkdir -p test-results
baseline_dir=$(mktemp -d ./test-results/phase12-reference.XXXXXX)
git archive 0a3c161 | tar -x -C "$baseline_dir"
(cd "$baseline_dir" && npm ci && npm run build)
npm run build
node scripts/measure-showroom.mjs "$baseline_dir/dist" baseline
node scripts/measure-showroom.mjs dist final
~~~

The harness writes fresh results beneath test-results/phase12-measurements. A third argument selects another evidence directory. Run with Node 24.17.0 and the repository lockfiles to compare equivalent toolchains.
