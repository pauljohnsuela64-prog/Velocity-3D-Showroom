# Mid-engine detail study

Archived collection experiment. The historical browser harness uses the retired vehicle selector. The original captures and Blender build instructions remain available for reference.

This offline experiment modifies the Innerscene mid-engine supercar for review in VELOCITY's existing renderer. Blender 5.2.2 LTS runs in background mode. Node and the repository's installed Playwright are used for captures. There are no runtime dependencies for this experiment.

## Reproduce from the original GLB

From the repository root, place the original file downloaded from the [Innerscene listing](https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5) at `test-results/inner-source/mid.glb`. The build verifies its SHA-256 before importing geometry. The input path can also be supplied explicitly.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/mid-engine/build.py -- test-results/inner-source/mid.glb --surface-baseline
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/mid-engine/build.py -- test-results/inner-source/mid.glb
npm.cmd run build
node node_modules/@playwright/test/cli.js test -c experiments/mid-engine/playwright.config.ts
```

The two Blender runs write original.glb, surface.glb (the prior wheel and lamp experiment) and improved.glb (the reconstructed fender) under test-results/mid-engine-experiment. A temporary Blender export is removed when the process exits. Neither file is copied into public or dist. The two comparison tests render the surface-mounted baseline and the recessed candidate. They intercept the Touring model request within a fresh browser page and save six canvas captures. Both use the same 1440 × 900 viewport, High quality, reduced motion, production lights and inspection controls. Each detail view follows its actual geometry. Modifying the lens can therefore slightly change its automatic framing.

The experiment preserves the source tires, wheelbase, cabin, body positions and panel silhouette. The scripts generate wheel hardware around the original hub centers, reconstruct both optical assemblies and tune the body finish and shading. CarConcept's wheel and lamp geometry would require fitting a different brake package and fender opening. The new components use the candidate's dimensions directly. See the [independent rights review](LICENSES.md) and [visual evidence](../../docs/reviews/phase-10-recessed-headlamp/README.md).
Run the independent Blender geometry check with the same background invocation, substituting experiments/mid-engine/verify_geometry.py for the build script. It reads both generated GLBs and exits with a failure on the obstructed near-side projector.
