# Review: 2026-12-01-edge-tiles-tie

Verdict: **FIXES 1 MUST + 8 NICE**. Math is correct.

Checked:
- Math: re-solved blind. xy = 2(x−2)(y−2) gives (x−4)(y−4) = 8, so 5×12 and 6×8, sum 108 (D). Variant: 3(x−2)(y−2) = 2xy gives (x−6)(y−6) = 24, so 4 shapes. verify.py passes.
  The row-by-row argument in sol1 checks out: 3 and 4 wide never work, 5 wide needs L = 12, 6 wide needs L = 8, and 7×7 is already 25 inside vs 24 edge, with the inside share only growing. The trap stories (one floor dropped; a floor counted twice, once rotated) are true as spoken.
- No answer leak: the pre-pause screens show only the generic floor (16 edge vs 8 inside, not a solution), with plain chips. D ✓ and 108 first appear on sol1-answer L2, and the variant's 4 first appears on its last line. Both chimes fire at line end.
- Packaging: intro 6.3 s; question card and choices are up at about 6.5 s. Duration 5:17; every chapter is ≥ 10 s and its timestamp matches the timeline. Title is 57 characters with the hook first, ends "| AMC 8 Geometry" and gives no answer. Thumb "Ring = Middle?" shares no word with the title, reads at phone size and shows no answer. Description follows §7, including "(Level 5 of 5)". pinned_comment is present. The visuals are distinct from 2026-10-31-border-tiles.
- No text below 48 px, no caption over 2 lines, and nothing below y ≈ 860.

## Fixes

1. **MUST: sol1-widths L4, overlapping fraction rows** (`Composition.tsx` lines 375–377). The three `EqSplit` rows sit at y = 460 / 590 / 720, only 130 px apart. Each `2\dfrac{1}{2}` is about 140 px tall, so the "½" of row 1 runs into the "1" of row 2, and row 2's denominator runs into row 3's "½". Fix:
   - Row 1 (`half the floor = 2½ full rows`): keep y = 460.
   - Row 2: move to y = 620.
   - Drop row 3 at y = 720. Put `\Rightarrow \dfrac{1}{2}\text{ row} = 6` at the end of row 2 instead (x ≈ 900, y = 620, start `w(3,'when half')`). The brief asked for this arrow form, and it ends at about x 1230, clear of the table at x ≈ 1330.
2. **NICE: sol1-widths L4 kid jump**, "three short rows match that when half a row is six". The link from "three rows minus six" to "two and a half rows" is not shown. Change row 2's left side from `3\text{ short rows}` to `3\text{ full rows} - 6`, giving `3 full rows − 6 = 2½ full rows`. All its numbers (3, 6, 2½) are already spoken on this line.
3. **NICE: sol1-widths L6→L7, the same jump for 6 wide.** "So one row is eight long" doesn't follow on screen. At L6, add a row under `half the floor = 3 full rows` (y ≈ 620, start `w(5,'three full')`): `4\text{ full rows} - 8 = 3\text{ full rows}`. Its numbers (4, 8, 3) are all spoken in L6.
4. **NICE: sol2 L7, negative pairs.** The line checks only −1 × −8, but says "negative pairs fail" in general. Reword to "Negative pairs fail: a side is at least three, so x minus four is at least minus one. Then y would be minus four." That is too long for one caption, so split it into two lines:
   - "Negative pairs fail: x minus four is at least minus one."
   - "Then minus one times minus eight needs a side of minus four."

   Add to the grey card a row `x - 4 \ge -1` that appears on the first of the two new lines.
5. **NICE: variant-answer L1 jump.** "Three times the inside equals two times the floor" comes with no "where from". Add a line before it: "The floor is the inside plus the edge, so it is one and a half insides." Show the row `\text{floor} = 1\dfrac{1}{2} \times \text{inside}` between the two existing rows. Alternatively, reword L1 so it says this and split it so the caption stays at 2 lines.
6. **NICE: variant-answer L3.** The voice says "add twenty-four to both sides", but no row shows it; the screen jumps straight to the box. Sol2 L4 did show its "+8" row. Add `xy − 6x − 6y + 12 + 24 = 0 + 24` at y = 510 with orange `+24` tags (size 52, so it ends before the chips at x = 900), and move the boxed row to y = 630. Don't show 36.
7. **NICE: unary-minus spacing in the KaTeX rows.** In sol2 L3 (`xy −4x −4y +8 = 0`) and variant-answer L2, each `EqSplit` part starting with "−" / "+" is typeset as a unary sign, which leaves uneven gaps. Prefix those parts with `{}` (`{} - 4${X_}`) so they get binary spacing, as the `+8` row in sol2 L4 already does.
8. **NICE: sol2 L2 label placement.** "x − 2" and "y − 2" both sit under the small floor, and "y − 2" lies below the "y" label rather than beside the inside rows. Put "y − 2" to the left of the purple rows (x ≈ 20, at the vertical middle of the floor) and "x − 2" directly under the purple columns.
9. **NICE: variant-answer L5, mini floors.**
   - The 10×12 floor is still not drawn at the end of L5: its grid starts on "ten by twelve" + 8, about frame 249 of the line, and builds too slowly. Start each grid on its "by" word, or shorten the build to ≤ 15 frames.
   - The 7×30 floor's right edge reaches x ≈ 1880. Move the grid column to x = 1490.

Also, outside this video: the `hooks.txt` row for this slug says "Tomas's", but the narration says "Tom's". Update the row so later hook checks compare against the real line. "Tom" doesn't clash with any other video in the batch.

## Fixed
1. MUST sol1-widths L4 overlap: done (row 2 at y 620, the arrow row `⇒ ½ row = 6` on the same line at x 1000 since x 900 collided; third row dropped).
2. L4 kid jump: done (`3 full rows − 6 = 2½ full rows`).
3. L6 kid jump: done (`4 full rows − 8 = 3 full rows` row).
4. sol2 negative pairs: done (line split in two; grey card gets `x − 4 ≥ −1` plus an `x ≥ 3` chip).
5. variant-answer "where from": done (new first line, `floor = 1½ × inside` row; old L0 split into 2 lines).
6. variant-answer +24 row: done (orange +24 tags, boxed row moved down; row placed at y 640 because it runs into the chips at x 900 higher up).
7. Unary-minus spacing: done (`{}` prefixes in sol2 L3 and variant-answer tidy row).
8. sol2 L2 labels: done ("y − 2" left of the floor, "y" moved to its right side).
9. variant-answer mini floors: done (grids start on "by" / first word for 10 by 12, column at x 1490).
Hook row in hooks.txt: Tomas's -> Tom's, done. New duration 5:27 (327 s); chapters re-copied into meta.json.
