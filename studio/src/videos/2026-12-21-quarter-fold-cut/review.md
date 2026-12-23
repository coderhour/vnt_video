# Review: 2026-12-21-quarter-fold-cut

Verdict: **FIXES 5 MUST + 10 NICE** (MUST = items 1–4 and 15). Math correct.

## Math (OK)
- Re-solved blind: the fold corner is the centre of the 16 by 12 sheet. The 4 cut copies run centre → corner,
  i.e. the sheet's 2 diagonals (each 20, so each half 10). Pieces: 2 × (10+10+16) + 2 × (10+10+12) = 72 + 64 = 136 (C).
  Edge count: 56 + 2 × 40 = 136. Variant 24 by 10 → 12 by 5, diagonal 13: 68 + 2 × 52 = 172 (= 2·50 + 2·36). `verify.py` passes.
- Traps all true as spoken: A 56+40 = 96, B 4 × 28 = 112, D 136+16 = 152 ("what you'd get if"), E 56 + 3 × 40 = 176 ("what you'd get if").
- No leak before the pause in the video: no 10, no unfolded sheet with cuts, no ✓; reveal captions are separate lines.
- Off-scale (pre-pause 480 × 300): ruler on the "8" side → diagonal 9.43 → total 131.5 (nearest C); ruler on the "6" side →
  diagonal 11.3 → total 146.6 (nearest D). The two rulers disagree, so the drawing doesn't hand over C. No fix.
- Packaging: card + 5 chips by ~6.2 s, intro 4.7 s, title 55 chars, thumb hook shares no word with the title, description has
  "(Level 5 of 5)" and 7 chapters all ≥ 10 s (recap 14.9 s), pinned_comment present, 4:53 total. Hook and name are distinct in
  hooks.txt (the sign-off is not: item 4).

## Fixes

1. **MUST** · sol1-cut L3 · `<Label … start={L3 + 6}>the cut is 10 long</Label>` shows 10 at frame 6 of the line, but "ten" is
   first spoken at frame 59 (words.json `sol1-cut:2`), so 10 is on screen ~1.8 s early. Fix: `start={wf(scene, 2, 'ten', 0, 0, 1)}`
   (the second "ten", "cut is ten long", frame 121, same anchor as the diagonal's "10" label).

2. **MUST** · sol1-pieces L6 and sol2 L6 · `Choices5 x={925} y={766}`: when C turns green it gains " ✓" and scales 1.12, so
   D/E shift ~56 px right and the E 176 chip reaches the frame edge (≈ x 1932, past the 1880 limit). Fix: `x={850}` in both
   Pieces and Sol2 (row then ends ≈ 1857). Nothing else sits at y 766–836 from x 850: in Pieces the sheet's bottom edge is
   at y 760 and the "16" label at x 620; the Sol2 figure ends at x 580. Traps stays at 925 (no ✓ there).

3. **MUST** · try2 · `<Countdown … x={1660} y={640}>`: the ring's bottom (≈ y 880) runs under the caption box and is cut off.
   Fix: `y={590}` (same as try1; the variant card ends at x 1400, so the ring and its title stay clear).

4. **MUST** · recap L2 · sign-off collides with this batch (hooks.txt last column): "Grab a…" opens block-of-three's
   ("Grab a pencil tonight…"), "See you at the next puzzle!" closes standing-dominoes' and lionel's, and "fold it twice" echoes the
   near-twin's "Fold a napkin twice…". New line: "Snip some scrap paper this week, and test the rule yourself. Enjoy the edges!"
   and `<SignOff … text="Enjoy the edges!" />`. Update the hooks.txt row (corrected row) after re-voicing.

5. NICE · intro frame 0 · `FoldFig start=0` and the "?" `Txt start=0` fade in over 10 frames, so frame 0 is an empty stage (SKILL:
   figure on screen from frame 0; the app Player's first frame is blank). Fix: `start={-10}` on the intro `FoldFig` and the "?" `Txt`.

6. NICE · intro · the big purple "?" at (470, 600) sits on the cut line (line is at y ≈ 614 at x 470; the "?" dot touches it).
   Fix: `x={400} y={540}` (line at y ≈ 657 there, glyph spans ≈ 440–540, clear).

7. NICE · recap L1 · the green "sheet's edge" icon (`<rect x={310} y={560} …>` in the recap `Svg`) is invisible: the second
   `Card` (y 500) renders after the `Svg` and its white fill covers it. Fix: move `<Card x={240} y={500} … color={GRN} />` above
   `<Svg>`, or put the green rect in its own `<Svg>` after that Card.

8. NICE · traps L4 (B) · after the four 8×6 rectangles slide together, their inner sides stay solid green, so the joined sheet
   shows the folds as green "edges" while the voice says "still joined along the folds". Fix: once `bs ≥ 0.9`, set each rect's
   stroke to `FOLD` with `strokeDasharray="18 12"`, and draw one green 460×344 outline (strokeWidth 6) around the block at (700, 370).

9. NICE · traps L3 (B) · kid test: "four times twenty-eight" never says where 28 comes from. Re-voice: "Choice B, one hundred
   twelve, adds four whole eight by six rectangles, twenty-eight around each." Split the row so each number appears as said:
   `4 \times` at `wf(scene, 2, 'four whole')`, `28 =` at `wf(scene, 2, 'twenty-eight')`, `112` at `wf(scene, 2, 'twenty-eight', 0, 16)`.

10. NICE · traps L6 (D) · the "16" label sits above the sheet's TOP edge (`y={480 - 6*22.5 - 18}`), so it reads as the top side,
    not the long fold. Fix: `x={1500 + 8*22.5 + 24} y={496} textAnchor="start"` (right end of the fold, ends ≈ x 1760 < card edge 1860).

11. NICE · asked L2 · "4 layers" is shown but the voice says "every layer". Fix: label text "every layer" (no re-voice), or
    re-voice "The cut goes through all four layers of the folded stack at once."

12. NICE · try1 · the scissors glyph (`FoldFig scissors`, at ≈ (1286, 634)) is hidden behind the question card; only a tick
    shows. Fix: drop `scissors` on the Pause1 `FoldFig`.

13. NICE · near-twin (`2026-12-14-stepped-cut-unfold`) and same-idea video: no grid/stair/×4 counter (good), but sol1-open uses the
    same squash flip (`scale(kx,1)` then `scale(1,ky)`) as the twin's unfold, and three lines are near copies:
    - question L3 ≈ twin's "That makes this six by six square. Its left and bottom sides are the folds."
      New: "That gives this eight by six rectangle, with folds on the left and bottom." (anchors 'eight by six', 'left and bottom' still match)
    - sol1-open L1 ≈ twin's "Unfold across the left fold. The cut flips over, like a mirror image."
      New: "Open the left fold, then the bottom fold. The cut gets mirrored each time." (anchors 'left fold', 'bottom fold' match)
    - sol2 L4 ≈ `2026-11-18-twelve-small-rectangles`' "each cut is a wall between two pieces. Both pieces count it…".
      New: "But every cut has a piece on each side. Both pieces use it, so it counts twice: eighty."
      (change `wf(scene, 3, 'two pieces')` → `'each side'` in Sol2; 'counts twice' and 'eighty' still match).
    The brief asked for a card flip (rotateY then rotateX); a perspective flip would separate the look further.

14. NICE · `videos/<slug>/script.md` heading still has the old title ("Fold Twice, Cut the Diagonal… | AMC 8-Style Level 5"):
    set it to the meta.json title.

15. **MUST** · Thumb (checked at 320 px wide: hook "Add Every Edge?" reads well) · the ghost unfolded sheet with its faint purple
    diagonals is exactly what the brief bans before sol1 ("the 16×12 unfolded sheet with its cuts") and gives away the aha,
    on the first image a viewer sees; and the folded rectangle is only ≈ 70 px wide at phone size. Fix: delete the ghost
    (the dashed 560×372 `rect` and the `<g opacity={0.35} stroke={VIO}>` group and the white cover `rect`) and draw the folded
    rectangle big (8:5, off-scale) inside the 660×560 box: outer `rect`/paths from (60, 150) to (560, 462): green
    `M 60 150 L 560 150 L 560 462`, fold dashes `M 60 150 L 60 462 L 560 462`, cut `(60,462)→(560,150)` strokeWidth 16,
    dot at (60, 462), ✂ at (540, 128), "8" at (310, 535) middle, "6" at (585, 330) start, both 72 px.

## Fixed
1-4, 15: done (Label anchored to second "ten"; Choices5 x=850 in Pieces and Sol2; try2 Countdown y=590; recap line + SignOff re-voiced, hooks.txt corrected row appended; Thumb ghost removed, folded rectangle big).
5-6: done (intro start=-10, "?" moved to 400,540). 7: done (green rect Card moved above Svg). 8: done (dashed FOLD inner sides + green outline). 9: done (re-voiced, three-part equation). 10: done ("16" at right end of fold).
11: done (label "every layer"). 12: done (scissors dropped on Pause1). 13: done (3 lines reworded, 'each side' anchors; card-flip not changed). 14: done (script.md heading).
