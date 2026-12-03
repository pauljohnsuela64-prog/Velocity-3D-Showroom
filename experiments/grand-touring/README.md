# Grand Touring body study

This isolated Phase 10 experiment starts with the packaged CarConcept adaptation. The Blender Python script verifies the donor hash before opening it and writes the candidate to test-results/grand-touring/gt.glb. From the repository root run:

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/grand-touring/build.py
npm.cmd run build
node node_modules/@playwright/test/cli.js test -c experiments/grand-touring/playwright.config.ts
```

The script moves the front and rear wheel assemblies as whole parts. For the rest of the vehicle it changes each vertex according to its position. The hood gains length and crown, the cabin moves rearward, the rear deck rises, and the lower valance and side waist acquire different profiles. Nearby panels and glass use the same continuous transformation at shared coordinates. The script adjusts surface normals to carry the original smooth reflections around the revised curvature. It preserves the embedded materials, triangle connectivity and named inspection points. The source and modification history are embedded in the GLB and available in the [credit notice](CREDITS.txt).

The browser comparisons serve the experimental GLB only inside an isolated browser request. Review the [showroom images](../../docs/reviews/phase-10-grand-touring/).
