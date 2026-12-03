# Phase 10 replacement research

**Archived.** The approved scope retains CarConcept as the sole vehicle. The following decisions and comparison images document the discontinued collection studies.

Reviewed 2026-12-01 after Touring failed human visual acceptance. A browser receives the model itself, and visitors can keep, publish and share exported pictures. Both uses matter when choosing an asset.

| Candidate | Evidence and decision |
| --- | --- |
| Unity Fan, Concept Car 001 | The creator dedicates both the model and the design to CC0, supplies a construction video and lists 142,700 triangles. The same download page labels the file Free Standard. This is the strongest lead for obtaining an independently supplied CC0 original. Confirm the applicable delivery terms, third-party marks and materials in that copy before shipping. [Creator listing and making-of link](https://sketchfab.com/3d-models/free-concept-car-001-public-domain-cc0-af71d64a89c04f5fb62a06bdd92c045b) |
| Spectral GT RS | The creator releases the procedural model, source and renders under CC0. Inspection of the actual exterior render showed exposed tire tops, slab-like hood and roof panels, and projecting rectangular lamps with little optical detail. These features would remain visible in the wheel and lamp inspection shots. Rejected on appearance. [Creator release](https://github.com/JaronKBragg7337/spectral-gt-rs) · [Rendered exterior](https://github.com/JaronKBragg7337/spectral-gt-rs/blob/main/spectral_gt_beauty.png) |
| Collect Cars, Hypercar | The publisher releases the geometry and renders under CC BY 4.0 and documents constructing it from original generated design sheets. Its published configurator render shows an uninterrupted dark canopy, glowing wheel rings and a light strip. The requested mechanical wheel and optical lamp detail is absent from the inspected view. Rejected for the intended close-ups. [Creator release and production method](https://github.com/drcollect/collect-cars) · [Rendered viewer capture](https://github.com/drcollect/collect-cars/blob/main/media/configurator-preview.webp) |
| CC Chimera and CC Cerberus | Their creator permits commercial images but expressly prohibits redistributing original or modified model files. Shipping a public GLB requires a separate grant. [Chimera terms](https://davzeppelin.artstation.com/store/qdwMO/cc-chimera-own-design-car) · [Cerberus terms](https://davzeppelin.artstation.com/store/DNLnx/cc-cerberus-own-design-sport-car) |

CC0 covers copying, modification, distribution and commercial use of the creator's work. Its terms reserve trademark rights. CC BY 4.0 similarly excludes trademark rights and requires attribution, a license reference and identification of modifications. For a shortlisted model, inspect the actual body, tires, wheels, glass and textures for third-party identifiers, then check an overview render and close-ups in the showroom before acceptance. [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en) · [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/legalcode.en)

The Mahi is another original concept. The creator lists CC BY and claims authorship of the design. The published render shows smooth painted panels and detailed rims, but an opaque canopy and simplified lamps. The archive requires sign-in, so its internal materials, textures and marks remain unverified. [Creator listing](https://blendswap.com/blend/5754)

Independent review of the Touring showroom screenshot confirmed the visual failure. Independent code review found that a replacement can reuse the collection lifecycle through its registry entry. On 2026-12-01 the existing collection passed lint, strict TypeScript, 15 unit tests, production build and all 43 Playwright scenarios with two workers. No replacement qualified for an in-showroom acceptance run.

## Innerscene source geometry inspection, 2026-12-01

The official download links returned binary glTF 2.0 files. Each file identifies Innerscene Corp as author, names CC0 1.0 in its copyright field and sets original_design to true on its root node. The files contain their own buffers and PNGs. Inspection took place in the ignored research directory outside the application assets.

| Original file | Bytes | Scene triangles | Meshes | Materials and embedded images | SHA-256 |
| --- | ---: | ---: | ---: | ---: | --- |
| [Front-engine grand tourer](https://www.innerscene.com/tools/library/3d-parts/generic-front-engine-grand-tourer-coupe-9a08f635) | 4,309,840 | 112,994 | 397 | 11 each | a84c0b8a02bd299fd21b2fccbbd2f953c567b591e74f5b7721c5bd51da6d077b |
| [Mid-engine supercar](https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5) | 3,949,472 | 104,282 | 345 | 12 each | ad0fd94845edb9af474407fe08fb379b624c56ec4d4b4ad6b47822b65c6f8903 |
| [1990s Japanese-style coupe](https://www.innerscene.com/tools/library/3d-parts/generic-1990s-japanese-style-sports-coupe-ace64592) | 4,346,128 | 113,490 | 400 | 11 each | ea9818049852d191e795d8bc999e2e911df696c47a846418a6497d59fbb3c29f |

Wheel geometry includes separate tire sidewalls, tread segments and brake calipers. The coupes use swept headlamp lenses with separate reflectors and housings. The mid-engine car has a slim lens, housing and daytime light blade. Each model uses clearcoat body paint, transmissive glazing (0.94 transmission) and clear lens material (0.98 transmission). The 2,048-pixel-square base-color maps look like nearly uniform color swatches. Inspection of all embedded map previews found no logo, lettering or decal artwork. The candidates contain registration plate geometry.

The preview copies retain the source geometry, color maps and shading. They rotate the front to +X, uniformly scale the vehicle length to 4.5 m and identify the actual near-front tire and lens for the existing inspection cameras. Paint primitives receive the Touring registry's test aliases so that factory rendering uses the original material. These aliases describe the isolated comparison only.

### Showroom decision

Reject all three for Phase 10. The grand tourer and Japanese-style coupe both show a stepped outer fender above the front wheel, broad five-spoke rims over a plain disc, and two flat grey projector faces inside an angular lamp. The white coupe's rear wing changes its silhouette, but its inspection views reproduce the same weaknesses. The mid-engine supercar has the strongest overview. Its inspection views expose a plain brake disc and rectangular caliper, while its crescent lamp sits proud of the body with an abrupt edge. CarConcept's wheel has depth between the spokes and its lamp follows the surrounding fender surface. The wheel and lamp are interactive destinations on every vehicle, so the mid-engine overview alone is insufficient for acceptance.

The inspected surfaces and embedded color maps showed no manufacturer marks. This finding is limited to the reviewed files and views. No candidate entered the distributable build. [All twelve showroom captures and attribution](reviews/phase-10-innerscene/README.md)

## Focused mid-engine improvement experiment (2026-12-01)

Blender 5.2.2 LTS rebuilt all four wheel faces, brake hardware and both lamp assemblies. The original tires, body silhouette and camera ownership were preserved. Body finish and crease shading were adjusted. A second pass fitted each headlamp perimeter to the actual fender surface. The final isolated GLB is 5,237,980 bytes with 137,730 triangles, compared with the original's 3,949,472 bytes and 104,282 triangles.

Independent review found clearer wheel depth, drilled rotors and readable projector elements. The final lamp still looks surface-mounted, and a small red patch of fender shows through the dark surround near the outer projector. Its appearance at inspection distance calls for a modeled opening with a recessed housing and a continuous lens-to-panel seam. The focused experiment stops here. Touring remains provisional. No geometry from CarConcept was reused. [Before and after](reviews/phase-10-mid-engine-experiment/comparison.png) · [Full-size views](reviews/phase-10-mid-engine-experiment/README.md) · [Offline processing](../experiments/mid-engine/README.md)
The final reconstructed headlamp failed bilateral geometry and independent showroom review on 2026-12-03. See the [measurements, decision and six captures](reviews/phase-10-recessed-headlamp/README.md).
The CarConcept-derived Grand Touring candidate was rejected. The rear retained the donor identity, while arch clearance and rocker reflections fell below its visual standard. [Full study](reviews/phase-10-grand-touring/README.md)
