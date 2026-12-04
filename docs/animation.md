# Animation guidelines

Stage the reveal in three beats: silhouette, reflected body line, then a settled inspection view. Use a GSAP timeline to coordinate these beats and a single camera owner at a time. Skip should land at the same usable endpoint as natural completion. Release the camera to visitor controls when the reveal ends.

Keep native scrolling. In Phase 5 map section progress to reversible camera positions using ScrollTrigger. Verify reverse travel, resizing and leaving mid-transition. Scope animations to their React component and revert timelines, listeners and triggers on unmount so revisiting the showroom cannot double the effect.

Use transforms and opacity for interface transitions. Start with 160–240 ms for selection feedback. Avoid animating layout on every frame. With reduced motion enabled, show the settled composition immediately, disable camera travel and pinning, and retain all content in reading order. Test switching the preference while the page is open.

## Phase 4 hero

The HTML entrance starts immediately. The eyebrow settles at 280 ms. The title enters at 40 ms and settles at 680 ms. The description runs from 150 to 510 ms and the studio link from 220 to 580 ms. Controls remain in the document flow and usable throughout.

The first rendered vehicle frame starts a separate 1.45 s eased camera move. Framing projects the vehicle bounds at the current angle and aspect ratio throughout the move. Reflected studio light rises from 0.50 to 1.02. The tween requests a scene frame on updates. Completion, skip or reduced motion leaves the camera in its inspection pose. Context loss and teardown kill active scene motion.

## Phase 5 scroll story

One sticky stage follows the native page through the front wheel and headlamp chapters. ScrollTrigger measures each chapter's anchor landing position. The overview, wheel and lamp correspond to progress 0, 0.5 and 1. Typography rises by 8 px as each chapter enters. The camera and reflected light move directly with scroll distance, so reversing or jumping to an anchor immediately selects the corresponding composition.

The first positive story progress settles the hero and releases its camera. Returning to the beginning restores the inspection view without replaying the entrance. Reduced motion removes the sticky layout, camera travel and chapter text animations. The same headings, links, credits and fallback image remain available.

The Phase 11 camera path curves between the overview, wheel and lamp. Each pose follows the current scroll position, including when the visitor reverses direction. The reflected light settles at 0.90 for the wheel and 1.08 for the lamp.
