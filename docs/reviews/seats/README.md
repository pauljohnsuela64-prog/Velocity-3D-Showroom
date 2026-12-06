# CarConcept seating review

| Studio angle | Released model | Local correction |
| --- | --- | --- |
| Front windshield | [Before](before-front.png) | [After](after-front.png) |
| Side | [Before](before-side.png) | [After](after-side.png) |
| Rear | [Before](before-rear.png) | [After](after-rear.png) |
| Elevated interior cutaway | [Before](before-elevated.png) | [After](after-elevated.png) |

Chromium rendered the models under identical studio lighting and camera poses at High quality. The elevated diagnostic view isolates the seats and steering wheel to show the layout beneath the roof.

The Khronos source matches the archived source checksum. Both source and v1.0.0 place four forward-facing buckets in a diamond around a center steering wheel. From the windshield, the center seats line up in projection and the staggered passengers appear alongside the driver. The seat parts are grouped by material across four meshes: InteriorSeatsColor1, InteriorSeatsColor2, InteriorSeatsFrame1 and InteriorSeatsFrame2. Their node matrices contain translations with identity rotation and scale. Moving a whole node would separate upholstery from frames.

The correction preserves the center driver and removes the rear-center seat components. The two passenger assemblies move 0.248 m aft, with their centers 0.525 m either side of the vehicle centerline. Orientation and upholstery stay with each shell. The world-space triangle intersection check found zero contacts between the final seat meshes and non-seat geometry. An earlier 0.413 m shift intersected the rear hatch and was discarded. This is a visual cabin layout check; occupant ergonomics were not measured.

Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan’s public-domain concept. These renders depict the VELOCITY adaptations. [Source, license and modifications](../../../public/models/CREDITS.txt)
