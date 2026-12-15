# Review: 2026-12-14-eighteen-bare-cubes (Opus reviewer, 2026-12-14)

Math: re-solved blind. Bare box sides in {4,3,2}, only 2·3·3 = 18, so one direction is painted at both ends and two at one end:
4 painted faces, the 2 bare faces adjacent. 5 painted–painted edges (top–left/right/front, front–left/right; left–right are
opposite), 2 triple corners: 2 + 4·3 = 14 (A). Squares check: 64 − 18 = 46, 46 − 2 = 44 cubes, 64 − 6 = 58 squares, 58 − 44 = 14.
Variant: 36 = 3·3·4, bottom bare, 4·3 + 4·4 = 28. Traps 18/20/24/16 all true as spoken. `verify.py`: all checks pass.
No answer leak found (no 14 / ✓ before sol1-edges L8, no 28 before variant-answer L7, no paint before sol1-faces L6).
Row reveals that looked late in end-of-line stills (sol1-faces L4, sol1-edges L1/L2, variant-answer L1/L3) land on the
last spoken word; checked with single frames at the next line's start: fine. Duration 5:21, chapters all ≥ 10 s and match
timeline.json, meta.json valid, pinned_comment present, title 58 chars, "(Level 5 of 5)" present. No copied wording from the
near-twins (painted-box-36, painted-cubes, hollow-cube-paint, painted-cube-staircase).

## Fixes

1. **MUST: intro, 8.43 s (limit 8 s).** The question scene starts at 8.43 s. Shorten the hook (also matches the on-screen
   word "bare"): `"Vera's cube hides eighteen bare pieces. Guess: how many have two painted faces?"` and set intro `hold` 0.3 → 0.1.
   Re-TTS only that line; update the intro chip `18 with no paint` → `18 bare` so shown == said. Re-check the intro ≤ 8.0 s
   in timeline.json. (This also shortens the moment where the QCard, `inAt={-50}`, fades in over the cube's right face at the
   end of the intro: at the intro's last frames the card's left edge sits on the cube at x ≈ 700–740.)

2. **MUST: Thumb hook shares a key word with the title.** Title "…How Many 2-Face Ones?" / thumb "Only Some Faces!" both use
   "face". Change the Thumb hook to **"Not All Six!"** (3 words, no title word, no answer). NICE in the same place: the chip
   "18 bare" repeats the title's first two words; replace it with a chip **"? painted"**, or drop it.

3. NICE: sol1-edges L2–L3, kid gap: why 5 edges and not 6 (4 painted faces make 6 pairs)? Left and right never meet. Change
   L3 to `"Then front with left, and front with right. Left and right never touch. Five edges, four unit cubes on each."`
   (re-TTS one line) and add a small grey line to the panel list under "front – right": `left – right: opposite` (52 px).

4. NICE: sol1-faces L4, "Only two times three times three" gives no reason why a 4 can't be used. The brief bans the
   "4 doesn't divide 18" line, so leave it unless the user lifts that rule. If lifted, add to L4: "A four won't fit: eighteen
   isn't a multiple of four." with the row `18 ÷ 4` ✕ (56 px) under `2 × 3 × 3 = 18`.

5. NICE: asked L2, the "2 faces" label is cut by the amber ring (ring `cx = x + 48`, `rx = 92` reaches x = 840, label starts
   at x = 840). Move the label to `x={880}` (or ring `rx={80}`).

6. NICE: sol1-faces L2, the peeled left slab still overlaps the shrunken bare box's top face (dx = −70). Use `const dx = -150 * slabP;`
   so the slab clearly separates; check the "left" label (x = pose.ox − 190) still clears it (move it to pose.ox − 260 if not).

7. NICE: variant-answer L3–L7 and traps L6–L7 (the "16" card): the hidden back-left vertical edge is drawn solid amber
   straight through the front face, so it reads as a line painted on the front. Draw hidden edges dashed (`dash: '14 10'`,
   opacity 0.6) as the hidden grey edges already are.

8. NICE: traps L2–L3, the "×3" badge sits under the cube thumbnail, not on the corners it describes. Put two "×3" labels
   (48 px, red) just above each red top-front corner cube of the thumbnail.

9. NICE: sol1-faces L1, "hidden inside" is not exactly true: the bare box reaches the two bare faces. Reword to
   `"Welcome back! The unpainted cubes always form one solid box."` (re-TTS, optional).

10. NICE: title wording is close to `2026-11-29-painted-cube-staircase` ("Painted Staircase: How Many 2-Face Cubes?"). If you
    change it: `18 Bare Cubes: Who Gets Paint Twice? | AMC 8 Painted Cubes` (58 chars); then the thumb hook in item 2 still
    shares no word.

## Fixed
1. done: intro "Vera's cube hides eighteen unpainted pieces. Guess: how many have two painted faces?" (spoken "unpainted", not "bare"), hold 0.1, intro 7.7 s; chip "18 bare".
2. done: Thumb hook "Not All Six!", chip "? painted".
3. done: sol1-edges L3 reworded + grey "left – right: opposite" row.
4. skipped: brief bans the "4 doesn't divide 18" line.
5. done: "2 faces" label moved to x=890.
6. done: slab dx -150, "left" label at ox-260.
7. skipped: hidden back-left edge is already dashed in traps and variant-answer.
8. done: two "×3" labels above the top-front corner cubes.
9. done: sol1-faces L1 reworded.
10. done: title "18 Bare Cubes: Who Gets Paint Twice? | AMC 8 Painted Cubes" (meta.json, hooks.txt row appended).
Voice check all match, name_check ok, words.json rewritten, chapters in meta description updated, total 5:20.9.
