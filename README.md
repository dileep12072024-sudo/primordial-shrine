# Primordial Shrine

Standalone Vite project for the Primordial Shrine portfolio. From this directory run `npm ci`, `npm run dev`, `npm run typecheck`, `npm test` (Node 22.13+), and `npm run build`. Preview the production output with `npm run preview`. The permanent creative and engineering specification is the [Shrine Master Plan](https://dileep12072024-sudo.github.io/primordial-nexus/#primordial-shrine/prompts).

The optional foundation view at `?review=foundation` renders pure black. The development-only query `?inspect` displays the normalized timeline position. ScrollTrigger measures the track from top/top to bottom/bottom. A frame depends solely on that position. Static input leaves the demand-rendered scene still. Reduced motion selects frame zero and removes the extended track. WebGL failure retains an accessible black fallback. The React Three Fiber group reserves the subject position for reviewed work.

## Asset and camera contracts

Register reviewed original assets in src/assets.ts with a deployable URL, creator credit and review reference. Resolve local asset imports through Vite or use base-relative public URLs. Keep source files, provenance, review notes and usage permission with each delivery. Unfilled slots stay empty.

- **Concept review.** First deliver one original character concept under the Master Plan's Illustrated Cinematic Realism direction. Review anatomy, negative space and shirt readability. Record the review before expanding the set.
- **Frames.** Lossless sRGB PNG, ordered by opening beat. Provide desktop and narrow crops and verify every corner keeps the framing at or above the hem. Hands appear first with separate fingers in a symmetrical sign, then chest and lowered head.
- **Character.** Original upper-body GLB, metres, Y up, front facing +Z, anatomical right toward negative X. Use separate upper-body, finger, head, eye-emission and garment controls. Follow the approved portrait for the bowed face, wavy hair, ungloved monochrome hands, white buttoned shirt, paired black checks and rolled sleeves. Preserve subtle silver edge light across the dark face.
- **Camera.** Perspective, centered on the approved crop, Y up, viewpoint along -Z. Initial lens and position are in src/camera.ts. Calibrate framing against reviewed reference images at each target aspect ratio before activating character rendering.
- **Voice.** Original cleared recording of “Primordial Shrine” with matching transcript. Supply a browser-playable recording and an end cue for the future eye illumination. The approved asset enables a native-button playback fallback and transcript.
- **Techniques and boards.** Original geometric symbols with editable sources and reviewed silver-on-black exports. Each skill claim needs a real project evidence link before publication.

The phase preview is deployed from main by the Pages workflow. Relative build URLs keep assets under the project path.

## Public opening film

The standard URL and the earlier portrait-review URL play the same original 7.5-second cel-animation study. The first frame ships with the page. Muted playback runs once where permitted. Scroll or use the keyboard to take over and reverse the timeline. The playback control also supports pause and replay. Reduced motion opens on the settled pose. All media is served from this GitHub Pages project.

The exposure sheet in `art/acting.cjs` controls the reach, contact, release, head turn and recovery. The vector drawings in `art/` shape the hands, forearms, clothing, hair and face for each frame. The renderer interpolates authored poses, projects the foreground and torso at different depths and encodes the sequence. Public media contains original line work. The user's private reference reel and supplied images stay off the public site.

The production build consumes the committed files in `public/film/`. To reproduce the master, install Sharp 0.35.5 locally in an offline tools directory, point `SHARP_MODULE` at that module and run `node tools/render-cels.cjs` with FFmpeg on PATH. For the fixed-camera pose sheet, run `node tools/render-cels.cjs --proof /tmp/acting.jpg`.

For deployment checks run `node tools/check-public-opening.cjs <site-url> <evidence-directory>` with Playwright installed and Chromium available. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_BINARY` to use an existing installation. The film is an illustrated motion study for review. The original voice and an articulated 3D character remain future asset work.
