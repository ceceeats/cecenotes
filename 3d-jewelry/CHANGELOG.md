# 3D Jewelry · Pendant Lab

/3d-jewelry/ opens the newest version. Older versions stay live at /3d-jewelry/vN/.

- v18: type-and-add engraving with a list of marks, symbol buttons, captions under every picture button, smooth one-curve teardrop ring, full-screen try-on with measurements under the picture, Loop flat/turned button removed (Sits does it).
- v17: chain patterns redrawn from the catalogue photos (Figaro 3+1, anchor bar, rollo, long link, foxtail, curb, beads), picture buttons for every choice, one-line sections, unused settings greyed out, shape selected on open.
- v16: ring sizes itself to the chosen chain with a 0.3 mm gap above the body, round-top teardrop, tap the ring in the grid to resize it, pendant sizes 10 and 15 mm.
- v15: tight fused join back, flat loop default, 0.4 wire for charms, tab and button icons, ring shape pictures.
- v14: the 20 catalogue chains with physical hanging (passes, hooks through one link, or can't hang), Swing mode, Organic on/off. (v14 was updated in place once.)
- v2 to v13: earlier builds (grid editing, 3D, signets, try-on, fit check).

## v19
- Signet rebuilt as one solid: true round inside, outer wall thickens from bottom to face, face flares into the shoulders.
- Every control panel laid out in labelled columns (laptop), stacked sections on phone.
- Signet guide drawing; shorter labels.

## v20
- Phone: size note folds into a Sizes button; five measurements on one line.
- Picking a shape keeps your chosen size (a 4 mm charm stays 4 mm).
- Engraving moves clear of a window and re-fits when you change shape.
- Padlock arch feet always stand on solid metal (crescent fix).
- Number boxes read the same everywhere (no 0,45 vs 0.45); capitalised symbol names; Cut style label.

## v21
- Signet: lower half is an even band; from the sides the walls taper up in near-straight lines to the face (low pyramid), slimmer sides, less gold. Guide drawing updated.

## v22
- Catalogue: a 4th mode button next to Charm, Pendant and Signet ring. 23 factory design pieces (D001 to D023), traced from each sheet's front view, scaled to the printed mm, thickness from the side view, with their own bail, second loops, stones and settings (star, bezel, channel, ball prongs, milgrain).
- Every catalogue piece works with the normal tools: size, ring size and wire, faces front or turned, chain, metal, finish, try-on. Reset says "Reset to catalogue" and puts the sheet back.
- New Sheet tab in catalogue mode: what the sheet says, a live check (height, width, thickness, stone, weight) and stone colours.
- The catalogue lives on its own in /3d-jewelry/catalog/ (catalog.js + pieces.js). Delete that folder and the Catalogue button disappears; nothing else changes.
- Small lab changes: ring opening down to 0.8 mm, thickness down to 0.5 mm, wide pieces stay in frame on a phone.

## v23
- No more black metal: a bright studio light replaces the dark room, so polished silver reads as silver and gold as gold (Charm, Pendant, Signet and Catalogue). Matte is a touch brighter.
- Catalogue pieces carry the details from their pictures: the sun's raised centre disc and ray ridges, the fish's gill line, eye, scales and tail lines, the star's ridges, heart clefts, the flower's petal domes and grooves, butterfly wing lines, the shell's ribs from the hinge, the eye's inner almond line with milgrain, the tilted heart's bead cluster, a fine snow texture on the pebbles.
- Gentle curves taken from the side views (evil eye, shell, butterfly); the classic puffy heart (D011) redrawn smooth; organic outlines softened a little, sharp points kept sharp.
- Stones show facets. v22 stays live as it was.

## v24
- Turned 90° rings now fuse as smoothly as front-facing ones: the edge rises into a small round knuckle under the ring (cast the same way as the front loop), and the 3D fillet follows the real surface (relief, texture, bend) and stays only where ring meets metal, so no web between the ring's legs, no seam and no torn edges.
- v23 stays live as it was.

## v25
- New Stones button next to the modes: opens Stone Lab (/3d-jewelry/stones/), a birthstone bezel builder.
- Everything else as v24. v24 stays live as it was.

## v26
- Stones is now a mode inside the lab (5th button after Catalogue), with the lab's own look, colours and every tool: Ring tab (drop ring fused like every piece, opening, wire, front or turned 90°, fits itself to the chain), chain, Depth (edge rounding, puff), metal, finish, mm grid, try-on, undo, export.
- New Stone tab: shape (round, oval, square, cushion, diamond, marquise, pear), stone size, long : wide, corners, turn, 16 stone colours by month, bezel wall, grip, top and bottom flush, open or closed back, dangle or double ring with its own bottom ring size.
- The bezel is the body with an open frame window; the stone sits in it flush with the top and the tip by default, and follows the outline if you move or stretch it on the grid.
- Stones lives in /3d-jewelry/bezel/ on its own: delete the folder and the button disappears.
- /3d-jewelry/stones/ now opens this mode. Stone Lab v1 stays live at /3d-jewelry/stones/v1/.

# Stone Lab (/3d-jewelry/stones/vN/)

## Stone Lab v1
- One faceted stone in a bezel: round, oval, square, cushion, diamond (on point), marquise, pear. Sizes 2 to 8 mm chips plus any size, long : wide, corners, turn the stone.
- Bezel: wall, flat face (a wide flat front frame), roundness, puff, top (1 = flush with the table), bottom (1 = flush with the tip), grip over the crown, open or closed back, quick presets.
- Rings: Dangle (one ring on top) or Double ring (top and bottom). Opening, wire and position for each ring, rings turned 90° or front facing, how far they fuse in.
- 12 birthstones by month plus white topaz, pink CZ, champagne, smoky. Metals 14k, 18k, rose, white, 925; polish, satin, matte. Live size, depth, metal weight and stone carat.
- Swing view, Front, Side, Top. Series tab saves each stone with a picture on this device. The link in the address bar keeps the exact design.

## v27
- New Earrings mode (6th button) with the first design, Dominic and Jackie's: a sculpted frangipani stud, a jump ring and a pear drop in a three prong setting, each a separate moving part. Swing moves the ring and the drop, the flower stays on the ear.
- Opens at a 5 mm pear (14.6 mm total). Size buttons 5, 6, 8, 12 mm pear; 12 is the sheet as drawn. Pear, flower, link, petal metal, loop wire and post all adjust; drag the dots on the mm grid to size the parts, with an average lobe drawn behind.
- Try on shows it at true scale on an anatomically measured ear (60 mm tall, lobe 18 × 18.5 mm), with small, average and large ears; laptop compares three sizes side by side.
- Export STL gives five closed meshes in mm: flower with post, jump ring, setting, stone for reference, whole earring.
- Earrings live in /3d-jewelry/earrings/ on their own: delete the folder and the button disappears. Phone: all six modes fit on one line. v26 stays live as it was.
- /3d-jewelry/ opens the newest version again (the page had become empty).

## v28
- Dominic and Jackie's rebuilt from the design sheet, measured part by part. Petals are deep spoons with a satin, brushed face and a fine polished wire edge; seven small round beads at the heart; neat collar where the post joins.
- Links are about half the old size and sit edge on, tucked behind the petals and the tip ("Ring as drawn" gives the sheet's small round ring).
- Setting as drawn: straight polished wall, bevelled back frame, three slim bar prongs ending in round beads over the stone. Open back by default so the stone stays bright.
- Real pear cut with crown and pavilion facets, light traced through them. Rolled ribbon butterfly back.
- Parts keep the sheet's proportions at every size, with a floor where silver would be too thin. New: Prong bead size. Earrings v2 lives in /3d-jewelry/earrings/v2/; v27 stays live as it was.

## v29
- Dominic and Jackie's traced from the design sheet by pixel and laid over it to check. Petals have the traced width all along and a round tip; the bowl curves up with no fold; side and lower petals lean forward, the top one stands straight, as in the side view.
- Heart beads, ring, loops, prong beads and pear curve at the sheet's sizes. The sheet's small round ring is back as the default bail; "Link edge on" stays as the other choice.
- Thinner bezel. Prongs are half sunk into the bezel wall and flow out of it.
- Silver tones sampled from the sheet, soft satin petals darkening toward the heart, darker contour lines, no pink.
- Try-on ear redrawn as a woman's ear with a small round lobe (16 mm). Earrings v3 lives in /3d-jewelry/earrings/v3/; v28 stays live as it was.
