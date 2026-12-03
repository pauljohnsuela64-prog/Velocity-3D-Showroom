# Mid-engine experiment asset review

Reviewed 2026-12-01 for the isolated Phase 10 experiment.

## Innerscene body and source materials

The original 3,949,472-byte GLB has SHA-256 `ad0fd94845edb9af474407fe08fb379b624c56ec4d4b4ad6b47822b65c6f8903`. Its glTF asset copyright identifies Innerscene Corp and dedicates the work to CC0 1.0 Universal. The scene root records `license: CC0-1.0` and `original_design: true`. The publisher describes this as its own unbranded design. CC0 permits modification, downloadable redistribution, commercial display and still images, including user photo exports. Attribution is optional. Trademark and patent rights remain with their holders. [Original listing](https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5) · [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/) · [Prior geometry and texture inspection](../../docs/replacement-research.md)

## CarConcept donor assessment

CarConcept wheels and lamp meshes are eligible for adaptation under CC BY 4.0. The publisher credits model and texture artist Eric Chadwick and copyright holder Darmstadt Graphics Group GmbH (2024). The project's distributed notice also credits the underlying public-domain concept by Unity Fan. Khronos and 3D Commerce marks have separate terms. The stock VELOCITY derivative already removes the plate, steering emblem and texture images. [Publisher evidence](../../docs/licenses/CarConcept-2026-11-27.json) · [Project notice and source](../../public/models/CREDITS.txt) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

If a wheel or lamp mesh is copied, retain the artist, owner, copyright year, source, license link and previous adaptation notice. Identify the borrowed parts and new modifications. Carry the credit with the downloadable model, showroom and exported photographs using the project's existing notice pattern. Apply the same credit to comparison stills depicting CarConcept. The planned replacement hardware is modeled specifically for this experiment.

## Implementation check

The experiment builder imports the hash-checked Innerscene GLB. The wheel script creates replacement components procedurally, and the lamp script uses the Innerscene lens surface as its modeling reference. Neither script loads CarConcept geometry or artwork. CarConcept attribution applies to any reference images depicting it. [Builder](build.py) · [Wheel geometry](wheels.py) · [Lamp geometry](lamps.py)
 
## Recessed headlamp and fender review, 2026-12-02

Cutting an opening in the Innerscene fender, reshaping its edge and rendering the modified body are adaptations permitted by the source GLB's CC0 dedication. The experiment design calls for a locally modeled lens, housing and optics. Generating those parts from geometry and materials defined by the project introduces no additional third-party asset license. The source dedication applies to the Innerscene contribution. The CarConcept comparison retains its separate credit. [Publisher's model listing](https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5) · [CC0 legal code](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)
