# Phase 11 visual and motion evidence

The baseline is the local production build of PR #11 at 6e81bd9. Each comparison uses the same Chromium/SwiftShader setup, default Auto quality, normal motion, DPR 1 and a fresh browser context. The settled screenshots were taken after the studio reported ready. Scroll-dependent framing and adaptive graphics can vary on other devices.

| View | Baseline | Phase 11 |
| --- | --- | --- |
| Desktop, settled (1440 × 900) | [Before](before-desktop-settled.png) | [After](after-desktop-settled.png) |
| Phone, settled (390 × 844) | [Before](before-mobile-settled.png) | [After](after-mobile-settled.png) |
| Desktop studio | [Before](before-desktop-studio.png) | [After](after-desktop-studio.png) |
| Phone studio | [Before](before-mobile-studio.png) | [After](after-mobile-studio.png) |
| Desktop photography controls | [Before](before-desktop-photo.png) | [After](after-desktop-photo.png) |
| Phone photography controls | [Before](before-mobile-photo.png) | [After](after-mobile-photo.png) |
| Desktop reveal and reversible story (WebM) | [Before](before-motion.webm) | [After](after-motion.webm) |

The recordings show the actual browser at 960 × 600 video resolution. The scripted input visits the front wheel, headlamp, front wheel again and the studio, then enters inspection and photography. Software rendering can skip intermediate frames. The darker stage improves separation from the lit paint and the stronger control hierarchy makes the export action easier to find.

| Capture measurement | Baseline | Phase 11 |
| --- | ---: | ---: |
| Desktop reveal announcement to ready | 1,588 ms | 1,647 ms |
| Phone reveal announcement to ready | 1,466 ms | 1,622 ms |
| Desktop drawing buffer | 625 × 468 | 625 × 468 |
| Phone drawing buffer | 296 × 166 | 296 × 166 |
| Horizontal overflow on both viewports | 0 px | 0 px |

Timing is one observation per build and viewport, measured by DOM state changes during the screenshot session. It includes browser scheduling and software GPU work. It does not establish a speedup or physical-device frame rate.

Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan's public-domain concept. These captures show the VELOCITY adaptation under studio lighting. [Source, adaptation notice and CC BY 4.0 license](../../../public/models/CREDITS.txt)

[Final 320 × 568 keyboard check](after-mobile-keyboard.png) shows focus on Champagne after tabbing out of the photography controls. A browser hit test confirmed the swatch occupied its visible position.
