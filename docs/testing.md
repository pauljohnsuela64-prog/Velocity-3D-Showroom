# Testing and acceptance

For Phase 0, inspect the branch and working tree, check relative Markdown links, compare the 14 ordered roadmap rows to the approved scope and check every changed file for whitespace errors. Include untracked documents in the checks. Record results in [progress](progress.md).

For executable phases, run the production build, TypeScript checks and relevant Vitest and Playwright suites locally. Add regression coverage for new behavior in the phase that introduces it. Exercise the real browser entry point. Mirror local checks in GitHub Actions when available. Record commands, results and failures.

| When introduced | Automated evidence | Manual evidence |
| --- | --- | --- |
| Shell and controls | Browser smoke test and keyboard navigation | Phone and desktop layout, zoom, focus order and screen reader labels |
| Viewer and motion | Fallback on renderer failure, skip and reduced-motion paths | Camera interruption, reversed scrolling, lighting and GPU frame time on a named device |
| CarConcept configuration | Valid selections, material mapping and reset | Visible finish matches the configuration summary |
| Photography and release | Export completes and published smoke test passes | Inspect downloaded image, credits and capture permissions |

For each phase, an independent reviewer checks the actual diff and acceptance evidence. Resolve findings and rerun affected checks. A human exercises the phase demonstration, records a dated pass or failure and authorizes the next phase separately. Keep failed or unavailable checks visible. Publication requires explicit human direction.

## Phase 0 manual acceptance

- Open README links and confirm the documents describe the intended showroom.
- Compare all roadmap rows with the approved sequence and review dependency timing.
- Inspect Git status on the setup branch for documentation-only changes.
- Confirm the empty asset register, accessible fallback, reduced-motion path and human publication controls.
- Record the human decision and any requested revisions in progress.

## Phase 1 manual acceptance

1. Check out `feat/phase-1-foundation`. With Node 24.17.0, run `npm ci`, then `npm run dev` and open the printed URL.
2. Confirm the browser tab title is ‚ÄúVELOCITY | Automotive Showroom‚Äù. Check that the main heading and introduction are readable against the dark background.
3. Press Tab on a fresh load. Confirm ‚ÄúSkip to content‚Äù is visible with a champagne focus outline. Press Enter and confirm focus moves to the main landmark.
4. Try a desktop viewport and a 320 px viewport. At 200% zoom, confirm the text stays readable and the page has no horizontal scrolling. In the accessibility tree or a screen reader, verify the banner, main landmark and single level-one heading.
5. Run the verification commands in the [README](../README.md). Record the date, browser, viewport and any failures in [progress](progress.md).

## Phase 2 manual acceptance

1. Run `npm ci` and `npm run dev`, then open the printed URL.
2. View the page at 320, 768, 1024, 1440 and 1920 px. Check that the wordmark and navigation wrap cleanly, the studio panel changes from stacked to side by side at 1024 px, and the headline clears the panel. Repeat at 200% browser zoom.
3. Tab from a fresh load. Activate the skip link, then test both navigation links and both call-to-action links. Confirm visible focus and that each link takes focus to its destination.
4. Enable reduced motion and verify that hover and focus feedback remains visible without transitions. Check text and control boundaries on the dark surfaces.
5. Run the README verification commands. Record the browser, sizes, date and result in [progress](progress.md).

## Phase 3 manual acceptance

1. Run the build and open the local preview. On a cold reload, inspect the stage as it loads. Confirm the final vehicle has readable wheels, paint highlights, glass and a contact shadow.
2. Resize between a 320 px phone layout and a large desktop. Check that the whole vehicle stays inside the stage and the skip link, studio navigation and vehicle credits work with the keyboard.
3. In browser developer tools, block the vehicle GLB request and reload with cache disabled. Confirm the still image and status appear, then unblock and reload to recover.
4. Disable WebGL in a separate browser session and reload. Check that the shell and credits remain usable. With WebGL enabled, use the browser's WebGL context-loss extension to simulate a lost context and check the still view.
5. With the vehicle settled and the viewport unchanged, inspect a performance trace for idle rendering. Record the browser, GPU, viewport and observations in progress.

## Phase 4 manual acceptance

1. Build and preview locally. Reload at desktop and phone widths. Watch the type settle while the model loads, then check the camera and reflections on the real vehicle.
2. Reload with network throttling. Navigate to The studio before the vehicle arrives. Confirm navigation works immediately and the delayed vehicle settles without a reveal.
3. Reload, activate Skip reveal with a keyboard, and compare the endpoint with natural completion. Resize during the move and check all four corners of the vehicle stay in frame.
4. Reload with reduced motion, then try switching the preference during a normal reveal. Confirm a static inspection pose and visible controls.
5. Exercise the Phase 3 failure checks and inspect a performance trace after completion. Record the device, browser and decision in progress.

## Phase 5 manual acceptance

1. Run the production build and preview. Scroll slowly from the opening view to the front wheel, then the headlamp. Check that the spokes and lens are visible and the text describes the part in view.
2. Reverse the scroll, then jump quickly between the chapter links. Confirm the same chapter gives the same view, the hero never restarts, and the page scrolls freely beyond the pinned stage.
3. On a narrow viewport, navigate with Tab and Shift+Tab. Check that chapter links clear the pinned stage, credits remain reachable and rotating or resizing the viewport preserves useful framing.
4. Load the preview directly at /#headlamp with a throttled connection. Verify that the model opens at the lamp when ready. Block the GLB and reload to check the still, status, credits and chapter navigation.
5. Enable reduced motion while reading, then reload. Confirm the chapters remain readable in order, the stage releases its pin and the vehicle holds the overview. Check a performance trace after scrolling stops.
6. Record browser, device, viewport, date and acceptance decision in progress.
## Phase 6 manual acceptance

1. Open the production preview on desktop. Activate **Inspect vehicle** during the reveal. Confirm the camera settles immediately and focus moves into the view.
2. Drag horizontally through a full turn. Use both arrow keys and the rotation buttons. Confirm front, side and rear presets frame the car at narrow and wide viewport sizes.
3. Use the wheel and lamp markers and their Camera view menu equivalents. Confirm each frames the named detail. Reset with Home and with Reset view.
4. Press the zoom buttons repeatedly in each direction. Confirm zoom stops at both limits. Check keyboard plus and minus.
5. On a touch device, swipe sideways to rotate and vertically to scroll. Follow a chapter link, then scroll backwards. Check that the story regains control and the page remains navigable.
6. Enable reduced motion, repeat inspection and exit with Escape. Check that focus returns to Inspect vehicle. Simulate a lost WebGL context during inspection and confirm the still image, status and credits remain available.

## Phase 7 manual acceptance

1. Preview the production build and select Atlantic blue, then Garnet. Watch the hood, doors and pillars. Check that glass, lamps, wheels, secondary roof paint and interior retain their original appearance.
2. Compare Factory gloss and Satin at the same camera angle. Check that the highlight softens and the configuration summary agrees with both selected radios.
3. Rotate or zoom, change paint, then reset configuration. The original champagne and gloss should return at the current camera angle. Separately use Reset view to check camera ownership.
4. At 320 px and desktop widths, use Tab, arrow keys and Space. Check focus, wrapping, the selected indicator and access to every control. Repeat with reduced motion.
5. Delay the GLB and choose a finish before it loads. Confirm the first settled car reflects the selection. Block the model or simulate context loss and repeat. The status should identify the factory still while the summary remains editable.
6. Inspect a performance trace after changing paint. Once the frame is drawn and other motion has settled, check that rendering returns to idle. Record device, browser, viewport and acceptance decision in progress.

## Phase 8 manual acceptance

1. Preview the production build. Open Graphics quality using the keyboard. Compare Economy, Balanced and High on the same car view. Check edge detail, ground shadow, visible focus and the selected option.
2. Choose a paint and finish, enter inspection and rotate. Change quality, then resize or rotate the screen. Check that paint, zoom and the inspected part are preserved.
3. Select Auto. Rotate continuously on a constrained device or under browser throttling. Observe the reported level. Confirm manual High or Economy stays selected during the same interaction.
4. Stop moving and record a performance trace. Switch tabs during the reveal or inspection, return, and check that the viewer settles and responds again.
5. At 320 px follow both chapter links. Check that headings and keyboard focus clear the sticky stage. With reduced motion enabled, confirm graphics settings remain available. Simulate context loss and verify the factory still, credits and configuration summary.
6. Record browser, device, viewport, physical GPU or software renderer, selected level and acceptance decision. To repeat the local comparison, build the production app, set VELOCITY_BENCHMARK=1, and run npm run test:e2e -- e2e/performance.spec.ts --grep "active orbit benchmark" --workers=1.

## Phase 9 manual acceptance

1. Choose Atlantic blue and Satin, enter inspection and select a recognizable camera preset. Open Photography mode with the keyboard and rotate or zoom. Verify the preset and paint remain recognizable.
2. Try 3:2, square and 16:9 at desktop and phone widths. Toggle framing guides, inspect the crop edges, and export a PNG. Check for the expected car, material, angle and crop, a legible credit strip and a clean image free of guides.
3. Open the file locally. Check dimensions of 1200 by 800, 1200 by 1200 or 1200 by 675. In a PNG metadata viewer inspect Description for the complete source, creator, CC BY 4.0 and modification notice.
4. Change the photo angle, then leave with Escape or Exit photography. Verify the prior inspection angle and zoom return. Exit inspection, use the story links and check camera handoff and paint.
5. Exercise reduced motion and different graphics settings. Stop moving and confirm idle drawing stops. Try an export with the model blocked or context lost, and interrupt a pending export by leaving photography. Check that no fallback still or canceled image downloads.
6. Record browser, device, graphics setting, dimensions, file size, download time and acceptance decision in progress.

## Phase 10 manual acceptance

1. Open the production preview on desktop and at 320 px. Confirm CarConcept appears, the page fits, and Exterior specification opens directly with paint and finish controls. Follow the page by keyboard.
2. Watch the reveal, then reload and skip it. Follow the wheel and headlamp chapters in both directions. With reduced motion enabled, confirm navigation reaches the same details.
3. Enter inspection. Rotate using mouse, touch or keyboard, try zoom limits, select each hotspot and reset. Exit and check that scrolling controls the camera again.
4. Choose Atlantic blue and Satin. Check the paint against the summary and inspect the glass, wheels and lamps. Switch graphics quality, resize and verify the selection persists. Reset to Champagne and Factory gloss.
5. Enter photography from a recognizable angle. Change the aspect ratio and guides, export a PNG and inspect its crop, visible creator credit and embedded license notice. Exit and verify the prior inspection angle returns.
6. Block vehicle.glb and reload. Check the CarConcept still, status and credits. Repeat with WebGL unavailable or context lost. Confirm live inspection and capture are unavailable. Restore rendering and let the stage settle: drawing should return to idle.

Record the browser, device, viewport and pass or failure in the progress record.

## Phase 11 manual acceptance

1. Open the production preview at 1440 ◊ 900 and 390 ◊ 844. Reload, then skip the reveal on a second visit. Check that both entrances land on the same composition, with readable text and working navigation throughout.
2. Scroll to the wheel, then the headlamp. Reverse partway, jump between chapter links and resize during travel. Inspect the roof reflection, wheel framing and return to the overview.
3. Enable reduced motion while the reveal or story is active. Check the settled vehicle, ordinary document scrolling and keyboard focus. Restore normal motion and enter inspection.
4. At 320 ◊ 568 open photography and tab from Export PNG into paint. Confirm the focused swatch stays visible and the page scrolls under keyboard and touch input. Check paint selection, finish, reset and focus indicators.
5. Change the camera and paint, choose a photo ratio, toggle guides and export. Inspect the PNG crop, paint and credits. Exit photography and confirm the inspection view returns.
6. Throttle or block the GLB, then test context loss. Inspect the status, fallback lighting and credits. Restore the scene, leave it settled and verify drawing stops.

Record device, browser, viewport and results in the progress record. To run a production preview in Git Bash, use `npm run build && npm run preview`.

## Phase 12 manual acceptance

Use the production build. In Git Bash run:

```sh
npm ci
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e -- --workers=2
npm run preview
```

1. On a named physical phone and desktop, record OS, browser, GPU if available, viewport and graphics preference. Load with a cold cache. Record transfer bytes, first visible vehicle and time to inspection. Capture the browser performance trace during a fixed orbit and after settling.
2. Compare the overview, wheel, lamp and fallback against the Phase 11 gallery. Reverse the story, resize and interrupt the reveal. Check glass, paint, reflection placement and the hero endpoint.
3. At 320 px and 200% zoom, use the keyboard to skip navigation, change paint, inspect, enter photography and exit. Verify visible focus, announced control names and status, and reduced-motion behavior. Repeat in Safari on iOS if available.
4. Export a configured PNG, check the image and credits and confirm camera restoration. Switch quality and verify idle draws stop. With context lost, verify the still, credits and configurator remain usable.
5. Record passes, failures and unavailable devices in the progress record. Physical GPU measurements and publication decisions require human confirmation.

## Phase 13 manual acceptance

### Local release candidate

1. In Git Bash run the following from the repository root. Use the local address printed by Vite. The production-hostname simulation uses a reserved test domain.

   ```sh
   npm ci
   npm run lint && npm run typecheck && npm test
   SITE_ORIGIN=https://showroom.example VERCEL_ENV=production npm run build
   npm run test:e2e -- --workers=2
   npm audit && npm audit --omit=dev
   npm run preview
   ```

2. Inspect the generated HTML with JavaScript disabled or View Source. Check the title, description, canonical and Open Graph URL, sharing image dimensions, alternative text and favicon. Open the social image and inspect its credit line.
3. Review the desktop and phone layouts. Follow the wheel and lamp chapters, interrupt the reveal, inspect and reset the vehicle, select paint and finish, change quality, then export a credited photograph. Verify keyboard skip, focus and reduced motion.
4. Block the model request or lose the WebGL context. Check the fallback still and credits and confirm capture is unavailable. Verify the packaged GLB with `sha256sum dist/models/vehicle.glb` against the asset register.
5. Review the hosting decision, intended production hostname and rollback target with the owner. Record local acceptance independently of authorization to publish.

### After an authorized deployment

1. Confirm the accepted deployment ID, commit and production domain in the dashboard. Check HTTPS, redirects, certificate validity and the production response for accidental preview protection or noindex.
2. Inspect actual response headers with `curl -I "$SITE_ORIGIN/"` in Git Bash after setting the real origin. Repeat for an actual hashed JS URL from View Source, the model, credits, favicon, social preview and a missing path. Verify status, MIME type, cache policy, CSP and frame restrictions. Check revalidation on a second request.
3. Open the public page on desktop and a phone. Inspect the browser console for policy violations, complete inspection and PNG export, check the credits, and repeat the fallback path. Check the real canonical and absolute image URL with a social preview inspector.
4. Record results, hosting usage and the rollback target. If a blocker appears, follow the [rollback procedure](release.md#rollback-after-a-separately-authorized-launch).
