# Primordial Shrine

Standalone Vite project for the Primordial Shrine portfolio. From this directory run `npm ci`, `npm run dev`, `npm run typecheck`, `npm test` (Node 22.13+), and `npm run build`. Preview the production output with `npm run preview`. The permanent creative and engineering specification is the [Shrine Master Plan](https://dileep12072024-sudo.github.io/primordial-nexus/#primordial-shrine/prompts).

The empty scene renders pure black. The development-only query `?inspect` displays the normalized timeline position. ScrollTrigger measures the track from top/top to bottom/bottom. A frame depends solely on that position. Static input leaves the demand-rendered scene still. Reduced motion selects frame zero and removes the extended track. WebGL failure retains an accessible black fallback. The React Three Fiber group reserves the subject position for reviewed work.

## Asset and camera contracts

Register reviewed original assets in src/assets.ts with a deployable URL, creator credit and review reference. Resolve local asset imports through Vite or use base-relative public URLs. Keep source files, provenance, review notes and usage permission with each delivery. Unfilled slots stay empty.

- **Concept review.** First deliver one original character concept under the Master Plan's Illustrated Cinematic Realism direction. Review anatomy, negative space and shirt readability. Record the review before expanding the set.
- **Frames.** Lossless sRGB PNG, ordered by opening beat. Provide desktop and narrow crops and verify every corner keeps the framing at or above the hem. Hands appear first with separate fingers in a symmetrical sign, then chest and lowered head.
- **Character.** Original upper-body GLB, metres, Y up, front facing +Z, anatomical right toward negative X. Use separate upper-body, finger, head, eye-emission and garment controls. Follow the approved portrait for the bowed face, wavy hair, ungloved monochrome hands, white buttoned shirt, paired black checks and rolled sleeves. Preserve subtle silver edge light across the dark face.
- **Camera.** Perspective, centered on the approved crop, Y up, viewpoint along -Z. Initial lens and position are in src/camera.ts. Calibrate framing against reviewed reference images at each target aspect ratio before activating character rendering.
- **Voice.** Original cleared recording of “Primordial Shrine” with matching transcript. Supply a browser-playable recording and an end cue for the future eye illumination. The approved asset enables a native-button playback fallback and transcript.
- **Techniques and boards.** Original geometric symbols with editable sources and reviewed silver-on-black exports. Each skill claim needs a real project evidence link before publication.

The phase preview is deployed from main by the Pages workflow. Relative build URLs keep assets under the project path.

## Phase 02B private portrait review

Open the standard Shrine URL and select the approved square original on your device. The optional Remember setting stores it in this browser profile so refreshing replays the sequence. Close portrait removes the stored file. The opening plays once: a fixed camera holds on separated fingers, the thumbs settle, then the upper fingertips meet. The camera pulls back to the bowed head. Pause or scroll to take control. Scroll to the lowered head, or use the browser’s keyboard scrolling. Reduced motion displays the whole portrait. The viewer decodes and composites the selected image locally and releases its object URL on close. Originals and derived captures belong outside public Git checkouts.

This review projects one portrait onto a depth surface with a perspective camera. Its movement is deliberately small because a front image does not contain hidden surfaces. Facial light and visible hand contacts come from the portrait. A matching articulated model and an original voice recording are required for release, turn and voice-synchronized eye animation. The nine-view collage is exploratory.

For repeatable visual checks, use the project-local `shrine-reference-review` skill.
