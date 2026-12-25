# Build brief: 2026-12-24-six-sliding-squares (AMC 8-style, Level 4, app only)
Question `amc_practice_amc8_geometry_template:c1-271`. **Answer 90 = choice C (index 2).** Variant (8 squares, side 6, each 1 right and 2 up): **148**.
No parent (nearest by wording, `2026-11-29-squares-hug-triangle`, is unrelated): all scenes are new. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Six squares with side \(5\) are drawn so that each one is \(2\) to the right and \(1\) above the one before it, as shown.
What is the total area covered by the squares?"
Choices: A 70, B 78, C 90, D 96, E 150.

## Figure (units, y up)
Square i (i = 0…5) has its bottom left corner at (2i, i), side 5. Outlines only until the reveal, then one filled shape.
- **Before the reveal: OFF-SCALE slides 2.4 right, 1.2 up** (area then reads 100.6, nearest 96, not 90; asserted). Labels "5" under and left of the first square, as in the
  bank figure; small arrows "2" and "1" between the first two squares. No grid lines before the pause.
- **Morph to the true slides (2, 1) on sol1-overlap L4** and turn on a faint unit grid from there.

## Must not be on screen early
- Before sol1-overlap L5: 12. Before sol1-new L1: 13. Before sol1-answer L3: 90 outside the choice row. Before asked: nothing filled in.
- Before variant-answer L5: 148. Variant / try2: no 5 × 4, no 20.

## Scenes (line = 1-based)
- **intro** L1: one square, then five more slide out of it like stairs. No numbers.
- **question** L1 prompt card + choice row right, figure left. L2 "5" labels. L3 arrows "2 right", "1 up" from square to square. L4 the whole outline glows. L5 choices glow as read.
- **asked** L1 one doubly covered cell-sized spot blinks, tag "counts once". L2 the outer outline traces itself.
- **try1** pause 5 s, card + choices visible.
- **sol1-overlap** L2 first square fills green, `5 × 5 = 25`. L3 second square slides 2 right, 1 up. L4 morph to true scale; rows `5 − 2 = 3`, `5 − 1 = 4` on the overlap's sides. L5 overlap
  x 2–5, y 1–5 turns violet, `3 × 4 = 12`.
- **sol1-new** L1 only the L-shaped new part fills, `25 − 12 = 13`. L2 third square, overlap x 4–7, y 2–6 violet. L3 the piece shared with the first square, x 4–5, y 2–5, flashes orange.
  L4 orange piece shown inside the violet rectangle, tag "already taken away". L5 squares 4–6 arrive, tag `+13` on each.
- **sol1-answer** L1 `5 × 13 = 65`. L2 `25 + 65`. L3 `= 90`, choice C green, chime at line end.
- **sol2** L1 dashed box x 0–15, y 0–10, two empty corners shaded light. L2 `5 + 5 × 2 = 15`. L3 `5 + 5 × 1 = 10`, `15 × 10 = 150`. L4 top left corner splits into 5 upright strips
  2 wide: x 0–2 (5 tall), 2–4 (4), 4–6 (3), 6–8 (2), 8–10 (1), all hanging from y = 10. L5 `5 + 4 + 3 + 2 + 1 = 15`, `2 × 15 = 30`. L6 that corner turns 180° onto the bottom right one, `30`.
  L7 `150 − 60 = 90`. L8 pill "When to use it: a neat outline in a box".
- **traps** L1 (E) `6 × 25`, overlaps flash red "counted twice". L2 (B) `150 − 6 × 12`, then number the 5 overlaps 1–5. L3 (A) a red 4 × 4 overlap next to the real 3 × 4, `25 + 5 × 9 = 70`.
  L4 (D) `25 + 5 × 14 = 95`, "96 needs even more", real tag `+13`.
- **variant** 8 squares, side 6, OFF-SCALE slides 1.3 right, 2.6 up (tall figure: about 15 × 24 units), labels "6", arrows "1 right", "2 up". **try2** pause 5 s.
- **variant-answer** morph to true slides on L1; overlap 5 wide, 4 tall; rows `6 − 1 = 5`, `6 − 2 = 4`, `5 × 4 = 20`. L2 `36 − 20 = 16`. L3 `7 × 16 = 112`. L4 `36 + 112`. L5 `= 148`, chime at line end.
- **recap** L1 card: squares dropping in, "+new" tag on each. L2 SignOff with the last line's text.

## Traps in one line each
A 70: overlap taken as 4 × 4. B 78: six overlaps taken away instead of five (bank note). D 96: no natural slip; each square would have to add more than 14. E 150: no overlap taken away (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Overlaps EVERYWHERE!"** (EVERYWHERE in red). Figure: the OFF-SCALE six outlines, "5" labels, purple "area?". No fill colors for the overlaps, no 90.
