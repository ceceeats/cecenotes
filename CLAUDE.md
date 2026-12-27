# CC Notes · rules for anyone (and any Claude) editing this site

This repo is cecenotes.co (Cloudflare Pages, deploys from `main`). Owner: Cece. Her brother may also edit while she is away.
This repo is public, so never commit prices, supplier or factory names, order numbers, personal details or passwords.

## Versions
- Every round of edits is a new version folder. Never overwrite an old version: `/3d-jewelry/vN/` stays live as it was.
- Copy the newest `vN` to `vN+1`, edit the copy, point `/3d-jewelry/index.html` at it, and add a `## vN+1` entry to `3d-jewelry/CHANGELOG.md` saying what changed.
- File and page names: short project name plus version number (e.g. "Pendant Lab v27").
- Commit to `main` only work Cece would clearly approve; anything uncertain goes on a branch and gets asked about.

## Branches (experiments)
- Everyone with access can edit everything, including `main`, which goes live on cecenotes.co straight away.
- Experiments and ideas go on their own branch named `play-<topic>` (e.g. `play-bezel`, `play-colors`). One topic per branch. Each branch gets its own Cloudflare preview link; the live site is untouched until it is merged into `main`.
- Before the first push in a session, ask whoever you are working with: "Branch or live?" If they are not sure, use a branch.
- Merging a branch into `main` (and deleting old branches) only when the person asks for it.

## Phone first, then laptop
- Build and check the phone look first (390 px wide), then the laptop look (1280 px), as two separate layouts. Laptop can show more and bigger; phone stays compact.
- Before every push: render the page at phone width, look at every section, fix anything cut off, overlapping or broken. No text may be cut off on the phone.
- No empty or wasted space: no gaps beside or under boxes, no lone item on its own row, no short line leaving a blank right side. Fill or tighten.
- Tapping any input, search box or dropdown must never make the phone zoom in (inputs at 16 px or more on phone).
- Never test only in your head: actually render it (headless Chrome is fine) and look.

## Look
- Light backgrounds only. Never black or dark backgrounds or dark fills anywhere. "Black and white" means white background, dark text.
- Pendant Lab keeps its own colours and fonts (see the `:root` variables in the newest `3d-jewelry/vN/index.html`). New lab features must use those same variables, buttons (`.seg`, `button.b`, `.picks .pk`), rows (`.row`: label, range, number) and panels (`section.panel` with `.grp`), so they look like the rest of the lab.
- Copy is short, plain, warm; no dashes unless needed; never the words "thrilled" or "resonate".
- Every screenshot or picture sent to Cece carries a visible label in its bottom corner; combined views are lettered A, B, C, D and explained.

## Pendant Lab (/3d-jewelry/)
- Modes: Charm, Pendant, Signet ring, Catalogue, Stones, Earrings. Add-ons live in their own folders and plug in through the `LABX` hooks: `/3d-jewelry/catalog/` (Catalogue), `/3d-jewelry/bezel/` (Stones) and `/3d-jewelry/earrings/` (Earrings). Deleting an add-on folder must only remove its button; the rest of the lab keeps working. When adding a hook, wrap the previous one (see `bezel/bezel.js`), never overwrite it.
- Every mode works with every lab tool: ring tab, chain, depth and edges, metal, finish, mm grid, try-on, undo and redo, export.
- Rings: the default is a fused teardrop ring, point down, that just touches the body (grown out of the edge, not a blend that fills the shape). Turned 90° rings fuse as smoothly as front facing ones. A ring sizes itself to the chosen chain with a 0.3 mm gap; a chain can never pass through a ring too small for it.
- Sizes: charm rings and the smallest pendants use 0.4 mm wire. Charm = plate up to about 5 mm, pendant = above 5 mm (1 cm and 1.5 cm standard), measured without the ring. CA022 is the standard charm chain, CA035 middle, GD040 for thicker pieces.
- Signet: round inside; the band tapers up from the sides to the face like a low pyramid, straighter toward the top, slim sides to save gold.
- Stones (bezel set birthstones): the bezel is the lab body with an open frame window. By default the metal is flush with the top of the stone and with the tip; thin wall; grip holds slightly over the stone's edge. Dangle = one ring on top; Double = rings top and bottom.
- Earrings: follow the design sheet part by part (petal curve, wire edge, bail, prongs, frame, butterfly), measured from every view, never a simplified version. Default bail is the sheet's own small round ring between two edge on loops, at the sheet's size; the slim edge on link is the option. Check by laying the render over the sheet, front and side, before showing it. Silver uses the sheet's sampled tones: warm grey shadows, clean white shine, never pink, never black. The try-on ear is a woman's ear with a small round lobe. Back stays open so light reaches the stone; the 925 never covers it. Small, slim, evenly polished parts.
- Catalogue: never show or commit the factory's name, prices, order numbers or their branding panel.
- Metals must never render black: keep the bright studio light.

## Working style with Cece
- Don't guess: check against the real data or the live page before relying on something.
- When changing an element she approved before, show her the earlier approved versions to choose from instead of drawing a new one.
- Links you send: title next to each link, and say whether it is a view or edit link.
- Anything to copy and paste goes in its own code block.
