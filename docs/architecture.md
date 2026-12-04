# Planned architecture

Phase 3 loads the studio module when its container approaches the viewport. Three.js parses a local GLB and builds a filtered room environment for reflections. React Three Fiber owns the on-demand render loop. The scene directly references the texture produced by the Three.js PMREM render target and applies the studio rotation. Teardown clears that reference before unmounting and disposes the target. A directional light casts a 1024 px shadow map onto the floor. The camera fits the vehicle bounds again on resize, and pixel ratio is capped at 1.5.

The HTML stage owns the loading announcement, credits and fallback image. Leaving the stage component aborts the request, disconnects observers and releases scene resources. After context loss the stage switches to the still image. Reloading starts a new graphics session.

| First need | Responsibility |
| --- | --- |
| Phase 1 · React, TypeScript, Vite, Tailwind | Render the semantic page shell and build static files with basic color tokens. ESLint and TypeScript check source. Vitest and React Testing Library verify shell markup, and Playwright exercises the production build in Chromium. GitHub Actions runs the same checks after authorized publication. |
| Phase 2 · Visual design system | Extend the Tailwind foundation with shared design tokens, component states and responsive patterns. |
| Phase 3 · Three.js, React Three Fiber, Drei | Three.js draws the scene. React Three Fiber connects it to React. Phase 12 retired the generic Drei environment loader because the studio generates its reflections locally. |
| Phases 4–5 · GSAP | Own the cinematic timeline and scroll choreography. |
| Phase 7 · Zustand | Share durable selections between controls, scene and summary when configuration spans those consumers. |
| Phase 13 · Vercel | Serve the approved static build after verifying hosting terms and deployment triggers. |

Keep CarConcept paint and finish definitions in the configuration module. A control changes a selected option ID. The summary reads the selection and the scene maps it to a material. Keep transient camera positions and frame updates inside the scene to avoid rerendering the interface every frame.

Lazy-load the viewer behind a readable HTML shell. Preserve a licensed still and textual options for loading errors and unavailable WebGL. Measure frame time, draw calls, texture memory and initial download on a named device. Cap rendering resolution, reduce shadows and pause idle rendering as measurements warrant. Release geometry, textures and materials when the studio is torn down.

## Scroll and camera ownership

The page publishes a clamped progress value outside React's render cycle. The renderer reads the current value after loading, subscribes to changes and unsubscribes on teardown. A single camera composition function handles the elapsed-time hero reveal, reversible story positions and resizing. Redundant progress updates request no frame.

The detail shots use world-space bounds from the local CarConcept. The wheel uses WheelFrontR. Both lamps share BodyHeadlights, so the renderer selects vertices on the near side and frames the lens with adjacent bodywork. A smooth interpolation between bounds, viewing directions and reflection intensities keeps each chapter reversible. The model names and orientation are specific to this asset.

## Visitor camera

The stage sends camera commands through a local subscription. The renderer grants inspection ownership after the vehicle has drawn. Entering settles the elapsed-time reveal and opens the overview. Story progress changes, anchor navigation or Exit inspection release the pointer and reapply the current story pose. Horizontal pointer movement changes the azimuth. Native vertical panning and browser pinch zoom remain available. Zoom commands change the perspective projection within 0.8 to 1.8 times normal magnification. Each accepted command invalidates the existing demand canvas. Wheel and headlamp markers project model-space geometry into the stage after framing the camera.

## Exterior configuration

The typed option tables in `src/configuration.ts` supply the labels, swatches and finish values. Zustand keeps the two selected IDs for the current page session. Actions validate IDs and ignore redundant selections. React reads the summary and checked radios from this store. After loading the model, the renderer reads the latest selection, subscribes directly and requests a frame when either ID changes.

CarConcept's seven primary body meshes share `Paint 1 Carmine`. The working material is one reusable clone. The factory selection restores the imported material object, including its original linear color. Satin raises base roughness from 0.24 to 0.55 and clearcoat roughness from 0.14 to 0.48. Metallic and clearcoat intensity stay at their imported values. Cleanup unsubscribes, restores the original references and disposes the clone before normal model disposal.

## Adaptive graphics

Each stage owns its quality preference. Auto starts at High. A hero, story or inspection update can mark a frame for sampling. The sample spans scene submission to the next browser animation callback; this includes browser scheduling and is not a hardware GPU timer. The callback does not request another scene draw. Four consecutive samples above 42 ms lower quality one step. Eighteen below 21 ms raise it one step. A transition starts a three-second cooldown. Intermediate samples break the corresponding streak. Manual settings bypass sampling; returning to Auto starts from the selected level.

| Profile | Drawing ratio | Directional shadow |
| --- | --- | --- |
| High | Device DPR, capped at 1.5 | 1024 square |
| Balanced | 85% of device DPR, capped at 1.25 | 512 square |
| Economy | 65% of device DPR, capped at 1 | 256 square |

The static car and light share a cached shadow map. A shadow resize disposes its old target and requests a fresh shadow pass. Future geometry or light changes must mark the shadow dirty. A hidden document suspends the scene loop, drops pending timing samples and restores demand rendering on return. Camera and paint remain in their existing owners.

## Photography

Inspection owns a visitor camera pose. Photography saves that pose and works on a separate copy of its angle, zoom and subject. Both modes drive the existing perspective camera. Native scrolling still updates story progress, while the photographer retains the composition until leaving the mode. Exiting photography restores inspection. Exiting inspection or following a chapter releases the camera to the current story position.

A user-initiated export draws once with the live renderer, camera, configured paint, lighting and shadow cache. A temporary camera copy projects the preview crop into a 1200 px wide drawing buffer. In the same JavaScript turn the exporter copies the screen-color result to a bounded 2D canvas, restores the live buffer and requests its next frame. Native PNG encoding runs after the copy. The preview mask, guides, controls and hotspots live in HTML and are excluded. The exported geometry is drawn at output resolution even on a narrow phone. Shadow resolution follows the interactive graphics profile.

Each export includes a visible credit strip and an uncompressed PNG international text chunk containing the distributed credit file. Leaving photography, losing the graphics context or unmounting cancels pending download delivery. Browsers may finish a native encoding operation already in progress. The temporary download URL is revoked after dispatch.

## Single-vehicle lifecycle

The stage lazily fetches the packaged CarConcept GLB once per mount. Its single renderer shares one camera between the hero, reversible story, inspection controls and photography. The configurator stores paint and finish in Zustand. The scene binds those selections to CarConcept's primary paint panels, and the HTML summary reads the same selections.

The stage owns the CarConcept fallback still and credit link. Photography reads the local credit file for PNG metadata. On teardown the stage aborts loading, cancels the reveal and releases shared geometries, materials and textures once each. The reveal uses elapsed time and checks the GSAP timeline's completion before returning to idle.
