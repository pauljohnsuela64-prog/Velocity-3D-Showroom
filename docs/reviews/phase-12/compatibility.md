# Phase 12 compatibility and independent review

The baseline is the production build at `0a3c161`. The candidate uses the existing Three.js environment texture directly. The audit used local Windows production previews and fresh browser contexts. Viewport dimensions below are CSS pixels. Browser emulation does not establish touch ergonomics or frame rate on a physical phone.

## Visual comparison

The independent captures use reduced motion, DPR 1, the default paint, the settled overview and Chromium SwiftShader. The desktop view is 1440 × 900 and the mobile view is 390 × 844.

| View | Baseline | Candidate |
| --- | --- | --- |
| Desktop | [Baseline](baseline-1440.png) | [Candidate](final-1440.png) |
| Mobile | [Baseline](baseline-390.png) | [Candidate](final-390.png) |

Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan's public-domain Free Concept Car 004. These screenshots depict VELOCITY's adapted geometry, materials and studio lighting. [Source, modifications and CC BY 4.0 license](../../../public/models/CREDITS.txt)

## Code review

The scene now receives the prefiltered environment texture before renderer configuration. The existing camera composition code still controls environment intensity. The rotation and original CarConcept GLB remain intact. Teardown detaches the scene's texture reference before disposing its render target. No changes to camera ownership, frame scheduling or photography were needed. The added regression changes paint and resizes after context loss, then checks that the canvas stays removed and drawing stays idle.

## Browser checks

Each browser reached live rendering with reduced motion. The checks exercised first Tab to Skip to content, Enter to focus the main landmark, horizontal fit, entry into inspection and photography, and a simulated graphics-context loss while photography was active. Each live view then showed a status and a decoded fallback image and removed the export action.

| Windows browser | CSS viewport | Result |
| --- | --- | --- |
| Bundled Chromium 159.0.8154.6 | 390 × 844 and 1440 × 900 | Passed |
| Chrome 158.0.8127.91 | 320 × 568 | Passed |
| Edge 158.0.4370.45 | 320 × 568 | Passed |
| Playwright Firefox 159.0 | 320 × 568 | Passed |
| Playwright WebKit 27.2 | 320 × 568 | Passed after skip-link fix |

WebKit originally sent the first Tab to the inspection button. A separate plain HTML fixture reproduced the behavior with a standard link and button. Explicitly placing the skip link in the normal tab sequence fixed the fixture and the production page. The unit assertion records the required attribute, and the browser check verifies actual focus movement.

In the paired desktop and mobile captures the roof reflection, body paint, shadows, wheel edges, typography and controls match. Each baseline/candidate PNG pair has the same SHA-256. Physical Safari and mobile touch, screen readers and hardware GPU performance remain manual acceptance items.
