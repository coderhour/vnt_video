# Review: 2026-12-14-tic-tac-toe-triangles

Verdict: **FIXES 4 MUST + 5 NICE**. Math is correct.

- Math: re-solved blind (brute force over all triples): 32 on the 3×3 grid, 16 on the 2×4 variant. verify.py passes.
  The families (16 + 8 + 8), the shelf count (24 + 24 − 16), the no-shelf 3/2 area (4 − 5/2) and the variant's
  "upright shelves are already counted" (in two rows, every triangle has two dots in one row) all hold. Every trap story is true as spoken
  (C = 32 − 4 sideways roofs, E = 32 + 4 no-shelf).
- Leaks: none. Before the pause there are no counts, family colours or shelves. The intro example (0,0),(0,2),(1,2) shows no area or count.
  The asked-scene triangle (0,0),(2,1),(1,2) has no area label.
- Packaging: the card and all choices are up at 5.9 s. Intro 5.3 s. Title 60 chars. Duration 5:10. Chapters ≥ 10 s, "(Level 5 of 5)" and the
  pinned comment are present, and meta.json is valid JSON. Near-twins: no wording or visual copied from
  `2026-11-19-isosceles-right-9-dots` or `2026-12-14-pegboard-area-six`.

## Fixes

1. **MUST: recap L2 sign-off card does not match the voice.** `Composition.tsx` Recap:
   `<SignOff … text="Go shelf hunting!" />`, but the voice says "…and go looking for a shelf. See you next time!". Change it to
   `text="Go look for a shelf!"`. Also update this video's hooks.txt line, which still has the old "go shelf hunting. Until the next board!" sign-off.

2. **MUST: thumb hook copies another video.** "Tilted Ones Too?" is already the thumb hook of `2026-12-01-squares-35-dots`
   (hooks.txt line 182). Change the Thumb hook to **"Skinny Ones Count?"** (brief pair 4). It shares no key word with the title, has no
   answer, and fits the amber skinny triangle already drawn. Update hooks.txt to match.

3. **MUST: key result rows are on screen for less than 1 s.** Each result pops on the line's last word and is removed at the next line's
   `from`:
   - sol1-legs L1: the boxed `base × height = 2`, the key rule of the whole video, shows for about 25 frames ("two" at +235, L2 at +260).
     Second `EqSplit` (y 370): change `end={L2}` to `end={L3}`. Nothing in L2 uses y 370; L3's counter at y 290 starts later.
   - sol2-level L3: `3 + 3 + 3 + 3 = 12` shows for about 24 frames. Change `end={L4}` to no end (INF) and keep y 250. Move the L4 items down:
     "shelf length 1" → y 340, "height 2" → y 410, and the `2 × 2 × 3 = 12` row → y 520. The kid can then see 12 + 12 before
     sol2-upright adds them.
   - sol1-roofs L3 "Family 2: 8" and sol1-skinny L3 "Family 3: 8" pop on "eight" and the scene ends about 1 s later. Raise `hold` on
     sol1-roofs and sol1-skinny from 0.5 to 1.2 in narration.json (re-run the timeline; no re-voice needed).

4. **MUST: the "½" corner label overlaps the box edge** (sol2-noshelf L4). The `\dfrac{1}{2}` Tex at left 744, top 476 (56 px) runs down to
   y ≈ 606, across the box's bottom edge (y 600) and next to the corner dot (820,600). Move it outside the box, right of the small corner
   triangle: `left: 836, top: 440`, which spans about y 440–570 and is clear of the dots at (820,400) and (820,600). Keep 56 px.

5. NICE: sol1-legs L2 `½ × 1 × 2 = 1` (the "= 1" pops on "area one") and the L3 counter's ×4 are each visible for less than 1 s. Change the L2 row's
   `end={L3}` to `end={L3 + 20}`, and move the L3 "2 diagonals" label from y 200 to y 120 so the two don't collide.

6. NICE: in sol2-noshelf L3 the "4 triangles" chip pops at `drawn`, but the 4th mini triangle draws at `drawn + 16`, so the end-of-line frame
   shows 3 triangles next to "4 triangles". Start the chip at `drawn + 24`, or start the triangles at `drawn - 24 + (k - 2) * 8`.

7. NICE: captions mix words and digits on one line: "one over 2", "a one by 2 box", "Legs one and 2", "Base 2, height one",
   "base times height is 2". If `caption_digits` skips "one" on purpose, at least make the fraction and dimension phrases match
   (for example "1 over 2", "1 by 2", "legs 1 and 2"). These are caption overrides only; the voice stays the same.

8. NICE: recap L1, the "→" in `Area 1 → base × height = 2` renders at about 30 px. Give its span `fontSize: 72`, or write it as `\rightarrow` inside the Tex.

9. NICE: in asked L1 the brief's "✓ triangle" tag never appears, and the tilted triangle's last side is still drawing at line end
   (gap near (0,0)). Start its `Poly` progress about 10 frames earlier so it is closed by "count too".

## Fixed
1. done: sign-off card "Go look for a shelf!"; hooks.txt row appended.
2. done: Thumb hook "Skinny Ones Count?"; hooks.txt row appended.
3. done: legs L1 box end=L3; level L3 sum stays (L4 rows moved to y340/410/520); roofs/skinny hold 1.2 (timeline re-run, words.json refreshed, chapters in meta updated).
4. done: ½ label moved to left 836, top 440.
5. done: legs L2 row end=L3+20, "2 diagonals" at y120.
6. done: "4 triangles" chip starts at drawn+24.
7. done: caption overrides (1 over 2, 1 by 2, legs 1 and 2, base 2 height 1, base 1 height 2); voice unchanged.
8. done: recap arrow now Tex \rightarrow.
9. done: tilted triangle starts 10 frames earlier, closed by "count too". The "✓ triangle" tag still only shows briefly (skipped, cheap fix not possible without re-timing).
Text sizes <48: none found. All stills re-read, no FAILED.
