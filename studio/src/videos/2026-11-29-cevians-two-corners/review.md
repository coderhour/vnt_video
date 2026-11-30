# Review: 2026-11-29-cevians-two-corners (independent, fresh context)

**Math: correct.** Re-solved blind: lines through B = {BA, BC, b1, b2}, through C = {CA, CB, c1, c2}, 7 distinct lines;
a triple of lines makes a triangle iff it is not all through B or all through C (any B-line × a different C-line meets
inside or on the triangle; only A is shared by BA and CA, and no third line passes through A). C(7,3) − 2·C(4,3) = 35 − 8 = 27.
Cases 9 + 9 + 9 = 27. Variant: C(8,3) − C(5,3) − C(4,3) = 56 − 10 − 4 = 42 = 12 + 18 + 12. `verify.py`: "main: 27 variant: 42 OK".
Trap stories are true as spoken: 9 (case 1 only), 18 (cases 2+3), 36 (27 + 9); the 24 story (C(4,2)·4) is worded as "what
you'd get if", the 6 red picks (C's line = BC) are exactly the all-through-B or repeat ones, and the missing mirror case is real.
No answer leak: chips have no letters, the 27 chip turns green only on sol1-cases L8, `= 27` lands on L8, variant `= 42`
and the badge land on variant-answer L6; nothing on screen before the pauses hints at a count. Hook, pinned comment,
chapters (all ≥ 10 s), title (56 chars), description and duration (5:37) are fine. Thumb reads at phone size, no answer.

## Fixes

1. **MUST — line names p, q, (r), s, t are never introduced.** sol1-cases L4 shows chips `BA` `p` `q`; traps L5–L6 show
   pairs `BA·p`, `p·q`… and a grid with columns `CA CB s t`; variant-answer L3 shows `BA·r`, `q·r`… But the figure never
   labels any line p, q, r, s or t, and the narration never names them. A kid sees new letters out of nowhere (in the
   traps scene the figure isn't even on screen). Fix: in `Fig`, add small italic labels (52 px, the line's colour) just
   outside the triangle at each segment's foot, fading in when that line turns its corner colour in sol1-lines L2/L3 and
   staying for the rest of the video (and on the variant-answer figure):
   p at b1's foot (844, 410) → label at (880, 400); q at b2's foot (1040, 637.5) → (1076, 628);
   variant r at (1040, 637.5) with p, q at (760, 312.5) → (796, 302) and (900, 475) → (936, 465) — keep the order p, q, r
   going down AC, matching the chips;
   s at c1's foot (486.7, 366.7) → (440, 360); t at c2's foot (353.3, 583.3) → (306, 576)
   (base-figure px, offset outward from the side; scaled with the group). In the traps scene (no figure), add a small
   legend under the 24 card's title row instead: "p, q = B's segments · s, t = C's segments" at 48 px, or show the figure
   at ×0.4 in the empty space right of the 24 grid (x ≈ 1500–1880 is free only on L4–L5, so a legend is safer).
   No narration change needed.

2. **MUST — thumb hook collides with both same-batch triangle-counting twins.** This video's thumb is "Got Them All?",
   `medians-hidden-triangles` is "Spot Them All?", `eight-dot-right-triangles` is "Find Them All?". Three "___ Them All?"
   thumbs in one feed read as template content. Change the `Thumb` hook to **"Overlaps Count Too!"** ("Too!" in red),
   which shares no key word with the title and gives nothing away. Re-render the thumb.

3. **NICE — asked L1 is copied word for word from `medians-hidden-triangles` (asked L1):** "A triangle counts if all three
   of its sides are drawn in the picture, big or small." Reword (re-voice) to e.g. "Tiny or huge, a triangle counts when
   all three of its sides are drawn here." and the on-screen rows to "A triangle counts" / "when all 3 sides are drawn" +
   tag "tiny or huge". (Also close: sol1-lines L1 "Each side of a triangle here lies along one of the drawn lines" vs the
   medians sol2 L1 "Every side of a triangle here lies on one of six lines" — acceptable, the methods differ.)

4. **NICE — title shares its question with the medians twin** ("Corners to Midpoints: How Many Triangles?" vs "2 From B,
   2 From C: How Many Triangles?"). Option: "4 Lines, 2 Corners: Count Every Triangle | AMC 8 Counting" (57 chars). Only
   if fix 2's thumb still shares no word with it (it does: no shared key word).

5. **NICE — sol2 L5–L6 row layout.** "3 of 4" sits left and "B : 4" far right on the same row (y ≈ 520), then "C : 4" lands
   under "3 of 4" in the left column, so B's and C's counts are in different columns. Put them on one consistent pattern:
   row y ≈ 520 `B: 3 of 4 → 4` (purple B), row y ≈ 600 `C: 3 of 4 → 4` (teal C), then `4 + 4 = 8`, then `35 − 8 = 27`,
   all left-aligned at x = 860; "same answer!" chip stays right of the last row.

6. **NICE — try1 figure (scale 0.42) is cramped:** apex A sits ~15 px under the choice chips (A label ≈ y 490, chips end
   ≈ y 476). It reads, but barely. Set `FP = { s: 0.48, tx: 20, ty: 480 }` (apex ≈ y 530, base ≈ y 860 minus labels — check
   the B/C labels stay above 860; if not, keep s 0.42 and just move ty to 500).

7. **NICE — wrapped rows.** sol1-lines L6 "a line from B × a different line from C → / they cross" and L7 "3 lines, NOT all
   through one corner → a / triangle", and recap L2 "3 lines through one corner → no / triangle." each break mid-phrase.
   Widen the `Label` w to 1040 and shorten: "B-line × different C-line → they cross", "3 lines, not all through one corner →
   triangle", "3 lines through one corner → no triangle".

8. **NICE — traps L7: the struck `6 × 4 = 24` row is gone.** The 24 card switches to only "Case 3 … missing!", leaving a
   big empty card. Keep the `6 × 4 = 24` row visible (y ≈ 470) with a red strike from L7 start, Case 3 ghost card under it.

9. **NICE — variant-answer L3 pair chips** (`BA·p`, `BA·q`, `BA·r` / `p·q`, `p·r`, `q·r`) on a fixed 215 px pitch give
   uneven gaps (the `p·q` row looks ragged). Use a flex row with `gap: 18` per row instead of fixed x. Same for traps L5
   (292 px pitch).

10. **NICE — hook opener pattern** "Theo draws four lines…" mirrors eight-dot's "Leo draws right triangles…" (same batch).
    Optional reword: "Four lines cut across this triangle. How many triangles is Theo looking at now?" (re-voice intro).

## Fixed

1. done: p, q, r, s, t labels in `Fig` (52 px italic, fade in with the line's colour in sol1-lines, always in cases/sol2/variant-answer); traps legend "p, q from B / s, t from C" at the foot of the 24 card.
2. done: thumb hook "Overlaps Count / Too!" (Too! red); hooks.txt updated.
3. done: asked L1 re-voiced ("Tiny or huge, a triangle counts when all three of its sides are drawn here."), rows "A triangle counts" / "when all 3 sides are drawn" + chip "tiny or huge".
4. done: title "4 Lines, 2 Corners: Count Every Triangle | AMC 8 Counting".
5. done: sol2 rows B: 3 of 4 -> 4, C: 3 of 4 -> 4, 4 + 4 = 8, 35 - 8 = 27, all at x = 860.
6. done: try1 figure s 0.42, ty 462 (apex clear of chips, C label clear of the caption).
7. done: wrapped rows now break deliberately before the arrow (Label w 1040).
8. done: traps L7 keeps the struck 6 x 4 = 24 row.
9. done: pair chips equal-width (minW) on traps and variant-answer.
10. done: intro re-voiced "Four lines cut across this triangle. How many triangles is Theo looking at now?"
Voice check all lines match, name_check ok, words.json regenerated, chapters in meta.json description re-copied (last chapter 5:13).
11. done: asked L1 re-voiced again, no shared opening with the medians twin: "Any size counts, as long as every side of the triangle is a line we drew."; rows "Any size counts" / "if every side is a drawn line", chip "all 3 sides drawn". tts check ok, words.json rerun, chapter 2 now 2:32.
