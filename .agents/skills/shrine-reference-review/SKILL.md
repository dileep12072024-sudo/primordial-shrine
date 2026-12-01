---
name: shrine-reference-review
description: Compare Shrine portrait framing, lighting, hand contacts and camera repeatability against the approved private source portrait using the browser review renderer.
---

Open the supplied single portrait and exploratory collage. Use the portrait to judge finger contacts, facial proportions, the hairline and paired plaid. The collage can clarify intent; its different profiles cannot supply missing rig views. Record obscured digits explicitly. For scene-specific landmarks and the camera envelope, read [the shot notes](references/shot-notes.md).

Start the local production preview. Run `scripts/check.cjs <preview-url> <private-portrait-path> <private-output-directory>` with Playwright installed. Optional PLAYWRIGHT_MODULE and CHROMIUM_BINARY select an existing installation. Store captures outside both public checkouts. Inspect the output images at display size and compare the eye line, chin, fingertips and cuff fold against the portrait. The script checks input privacy, dimensions, motion preference, freeze and reverse; these checks cannot approve likeness or hidden joint anatomy.

If a camera move doubles outlines, stretches plaid or reveals an unsupported side, reduce the camera travel and rerender. Preserve the original input. An image projected on depth geometry can test framing and exposed surface parallax; body rotation and finger release require an approved articulated asset.
