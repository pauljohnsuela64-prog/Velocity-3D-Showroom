# Asset licenses

The asset register starts empty in Phase 0. The repository's [MIT license](../LICENSE) covers its software and associated documentation. Check each model, texture, environment map, still, font, sound and depicted brand separately.

Phase 2 uses operating-system fonts and original CSS for the wordmark and studio surface. The build distributes no font files or third-party visual assets.

Before import, record a row with the actual source and retain a dated copy of the permission evidence. Check modification, redistribution in a downloadable web build, commercial display and photography-mode export. Record attribution exactly as required and where visitors will see it. Hold assets with missing or ambiguous rights outside the build until cleared. Verify marks and vehicle likeness rights separately from the mesh license.

| Asset and local path | Creator and source URL | License/version and dated evidence | Permitted uses and restrictions | Required credit and placement | Reviewer/status |
| --- | --- | --- | --- | --- | --- |

## Phase 3 vehicle clearance (2026-11-27)

The 34,288-byte Phase 11 fallback (1103 × 826) at `public/models/vehicle.webp` is a Chromium render of the adapted vehicle under the project's studio lighting. The same model attribution and license notice are available beside both views. The final adaptation removes non-lamp emission left behind by the original emissive textures and adjusts metal response on the rims, brakes and discs.

| Asset and local path | Creator and source | License evidence | Use and restrictions | Credit | Review |
| --- | --- | --- | --- | --- | --- |
| Car Concept derivative, `public/models/vehicle.glb` | Eric Chadwick, Darmstadt Graphics Group GmbH, based on Unity Fan’s public-domain concept | [Publisher metadata](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/CarConcept/metadata.json), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Commercial display, modification and redistribution with attribution, license link and change notice. Preserve attribution with future photo exports. | [Distributed notice](../public/models/CREDITS.txt), linked from the showroom | Cleared for the documented derivative |

The upstream GLB was 11,778,688 bytes, SHA-256 `c272098089d78c5cd9fd9f24ff50ee8acf8d932c55f2d55fc10adb6c8998966b`. Its license plate and texture artwork include separately controlled marks. The adaptation removes all source images and the plate and steering emblem geometry. The fictional concept has no claimed relationship to a vehicle manufacturer. The source credits Khronos and 3D Commerce marks separately. [Publisher model history](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) and [trademark notice](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/LICENSES/LicenseRef-LegalMark-Khronos.txt).

The pre-seating PR #14 GLB was 6,754,016 bytes (6.75 MB), SHA-256 `bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52`. It contains 95 meshes, 213,195 instanced triangles in the scene and 22 materials. It uses standard metallic-roughness materials, alpha-blended glass and clearcoat. Geometry preserves the upstream positions and normals. Removing the textures eliminates baked occlusion, tire tread and paint microflake detail. No image downloads or geometry decoders are required. The packaged root transform puts the front along +X, uses +Y for height and scales the car to 4.5 m in length. [Dated publisher evidence](licenses/CarConcept-2026-11-27.json)

## Photography exports

CarConcept photographs retain a visible Car Concept creator, copyright, license and adaptation credit. The PNG Description (iTXt) embeds the complete distributed CREDITS.txt, including the source URL, CC BY 4.0 link and full modification notice. Successful export requires the local credit file. The browser downloads the image locally.

## Archived Phase 10 Touring clearance (2026-11-30)

Touring was removed when the single-vehicle scope was approved. The paths and measurements below describe the retired prototype.

| Asset and local path | Creator and source | License evidence | Use and restrictions | Credit | Review |
| --- | --- | --- | --- | --- | --- |
| Touring derivative and its studio rendering, `public/models/touring.glb` and `public/models/touring.webp` | Kenney, sedan from [Car Kit 3.1](https://kenney.nl/assets/car-kit) | [License supplied inside the official archive](licenses/Kenney-Car-Kit-2026-11-30.txt), [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) | Modification, downloadable web redistribution, commercial display and exported photographs permitted. CC0 does not grant trademark rights. | Optional Kenney credit in the [archived notice](licenses/Touring-adaptation.txt), showroom and photographs | Cleared for the generic sedan derivative |

The official ZIP contains a generic, stylized sedan. Review of the publisher preview, source geometry, UV assignments and shared color palette found no manufacturer identity, logos, sponsor decals or branded lettering on this sedan. Its broad body panels, simple windows, rectangular lamps and plain wheels depict no identified production model. The derivative uses only the mesh geometry and showroom materials. The publisher's sedan GLB has SHA-256 `b532ea7d2c59f7f6b22b138cf1955218a2c1898f1cea932af4d3fd563c3959b7`.

The distributed Touring GLB is 70,964 bytes, SHA-256 `a0d5e0c5331eba6dbdfdd72373ff34c394fb96b3e3ef72e540d3ec4deae870f3`. It uses the same archive's sedan OBJ positions and normals, partitioned by their source palette coordinates into 14 mesh nodes with seven local materials. Its 2,032 source triangles include seven zero-area triangles. The resulting file has no images, external buffers or decoder dependencies. Its length is 4.5 m, with its nose facing +X and its near side facing +Z.

The adapted front lenses use a warm amber material so the near lamp remains identifiable against the Alpine white body.

Kenney explicitly permits commercial use and optional plain-text credit; its logo is reserved for the publisher's official projects. The derivative and exported photographs use the name only for creator attribution. [Publisher usage guidance](https://kenney.nl/support)

## Innerscene candidate rights review (2026-12-01)

Each first-party listing identifies Innerscene as the original source, describes the design as unbranded and dedicates the downloadable GLB to CC0. The publisher names no earlier repository, vehicle manufacturer or separate texture author. These are the publisher's provenance statements.

| Candidate and original listing | Listed publication | Publisher's stated license |
| --- | --- | --- |
| [Front-engine grand tourer coupe](https://www.innerscene.com/tools/library/3d-parts/generic-front-engine-grand-tourer-coupe-9a08f635) | 2026-10-22 | CC0 1.0 Universal |
| [Mid-engine supercar](https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5) | 2026-10-30 | CC0 1.0 Universal |
| [1990s Japanese-style sports coupe](https://www.innerscene.com/tools/library/3d-parts/generic-1990s-japanese-style-sports-coupe-ace64592) | 2026-10-22 | CC0 1.0 Universal |

The 2026-09-24 library agreement requires contributors to hold rights to the parts they release, including textures and brand artwork. The published permission covers modified GLB downloads, commercial showroom display, fallback images and visitors' exported PNGs. Attribution is optional. The five-year listing period governs hosting. The dedication continues for downloaded copies. [Innerscene library terms](https://www.innerscene.com/tools/library/terms)

CC0 reserves trademark and patent rights. Innerscene's description supports original authorship, but supplies no separate manufacturer endorsement or third-party release. The project therefore checks each actual file and its rendered bodywork, glass, wheel centers, tire sidewalls and lamps for identifiable brands or vehicle designs before integration. [CC0 legal code, sections 1–4](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en) · [Candidate and visual decisions](replacement-research.md)
The experimental Grand Touring derivative retains the CarConcept CC BY 4.0 grant. Independent review verified its embedded attribution, source and both modification notices. [Experiment credits](../experiments/grand-touring/CREDITS.txt) · [Showroom evidence](reviews/phase-10-grand-touring/README.md)

## Phase 13 release artwork

The social preview at `public/social-preview.png` is a 1200 × 630 composition of the licensed VELOCITY studio still, with the project wordmark and a visible creator, copyright, adaptation and CC BY 4.0 credit strip. Its PNG Description embeds the distributed source and modification notice. The project-authored SVG favicon uses the two champagne strokes from the existing VELOCITY wordmark. [Car Concept source, license and modification notice](../public/models/CREDITS.txt)

## Published seating correction

The published GLB retains the CarConcept CC BY 4.0 source and credits. It contains the center driver and two mirrored passenger seats. Its size is 6,754,148 bytes and SHA-256 is `e82319951e7ccf0c846e648f2fdebd2bb9592460306b9c109275cc656a94fd64`. Both the GLB metadata and distributed notice describe the cabin adaptation. The refreshed 1103 × 826 fallback and 1200 × 630 social card show this revision. The card includes the updated credit notice. [Before and after renders](reviews/seats/README.md)

The refreshed fallback is 39,402 bytes with SHA-256 98ed5b2df0ea90a21992758a3573a137d93ec7c699d2bc79a85a39762dcb3301. The social card is 256,805 bytes with SHA-256 f5bc5b3dd8adca4862b28ed7a23ddff45f31d02579e4582e6d75351eec29cb87.

All three SHA-256 values above matched the final public verification for the [published release](release.md#published-release).
