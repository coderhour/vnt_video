# Review: 2026-11-29-three-prime-products (built, 6:10)

Verdict: **FIXES 1 MUST + 6 NICE**. The math is correct.

## Math (checked)
- Blind re-solve: 2·3·p → 102, 114, 138, 174, 186 (5); 2·5·p → 110, 130, 170, 190 (4); 2·7·p → 154, 182 (2);
  2·11·13 = 286 is too big; 3·5·p → 105, 165, 195 (3); 3·7·11 = 231 is too big. Total **14 (D)**. `verify.py` passes.
- Solution 2's row counts 1+3+3+2+2+3 = 14 are right. The 17-and-up claim holds (14·17 = 238 and 15·17 = 255 are both over 200).
- Variant 50–100: 66, 70, 78 → **3**. All other products are out (30, 42, 102, 110, 105, 154).
- Trap stories, as spoken: A = 14 − 3 (drops the 15·p group) ✓; B = 14 − 2 (drops the 14·p group) ✓; E = 14 + 2 ✓;
  C uses "what you'd get if…" ✓; 1·2·53 = 106 ✓.
- No answer leak: the 14 is only revealed by "Fourteen!" after the pause (its caption is a separate line). The variant's
  "So the count is" caption has no number, the pause cards show no dots or ✓, and there is no figure to measure for off-scale.
  The "3" that is on screen in the variant (2 × 3 = 6, "three different primes") gives no hint of the count.

## Fixes

1. **MUST: variant-answer, line 3 (spoken vs shown).** At "over", the screen shows `14 × 11 = 154` and `15 × 7 = 105`, but the
   voice never says 154 or 105. The kid also isn't told why these two products are the ones to test (they are the smallest
   products for the pairs 2, 7 and 3, 5).
   Split line 3 into two lines:
   - L3: `"Two and five: just ten times seven, seventy."`
   - new L4: `"Two and seven start at fourteen times eleven, one hundred fifty-four. Three and five start at fifteen times seven, one hundred five. Both are over one hundred."`
     (caption about 85 characters, so it stays within 2 lines; add a `captions` entry with digits if needed:
     "2 and 7 start at 14 times 11, 154. 3 and 5 start at 15 times 7, 105. Both are over 100.")
   In `VarAnswer`, the 2 × 5 window keeps the `10 × 7 = 70` row on L3 (index 2). Change the two red rows to
   `t0={P(3,'fourteen times')} t1={P(3,'one hundred fifty-four')}` and `t0={P(3,'fifteen times')} t1={P(3,'one hundred five')}`,
   with both `> 100` tags at `P(3,'over')`. Then shift the later indices: `L4 = at(scene, 4)` (the pulse),
   `P(5,'three')` for the "3 numbers" chip, and `lineEnd(scene, 5)` for the confetti and chime. Re-voice this scene with `tts.py`.

2. **NICE: sol2, line 4 (13 row).** The 7 and 11 rows show their too-small products (42, 70, 66), but the 13 row skips
   6 × 13 = 78. A kid who just watched 66 drop out will wonder about it. New line:
   `"Biggest thirteen: seventy-eight is too small. One hundred thirty, one hundred eighty-two and one hundred ninety-five work. Three again!"`.
   Add `<NC x={x0} y={RYK(2)} v="78" start={P(3,'seventy-eight')} bad />` and shift the 130, 182 and 195 chips one slot right
   (`x0+dx`, `x0+2*dx`, `x0+3*dx`). The `3` bubble at x = 880 still clears 195 at x0 + 3·dx = 725 (+ about 120 wide).

3. **NICE: sol2, line 3 (11 row).** "110, 154 and 165 work" never says why 3·7·11 = 231 is missing. Append " The rest are too big."
   to the line. If the caption then runs past 2 lines, drop "Biggest" and start the line "Eleven: …".

4. **NICE: traps, line 3 (choice E).** "counts those two numbers twice" doesn't show HOW anyone would count 154 twice. New line:
   `"Choice E, sixteen, counts fourteen times eleven again as twenty-two times seven. Keep the primes in order, and each one shows up once."`
   If that is 3 caption lines, split it after "seven." Optionally add a `22 × 7` row under `14 × 11` in card E.

5. **NICE: traps, cards A/B/E/C.** The summary rows `14 − 3 = 11`, `14 − 2 = 12`, `14 + 2 = 16` and `14 − 1 = 13` are never
   spoken. Either fade each one in at the choice's number word (already spoken) and accept it as a label, or end each line with
   e.g. "fourteen minus three" spoken. The low-cost fix is to accept it, but delay each row to the END of its line
   (`lineEnd`-style) so the row reads as a summary of what was said, not a new claim.

6. **NICE: intro hook wording.** "How many results land from one hundred to two hundred?" reads oddly, because one multiplication
   gives one result. Try: `"Dev multiplies three different primes. How many of his products can land from one hundred to two hundred?"`
   (still about 7 s; check that the intro stays ≤ 8 s). It is different from all hooks in hooks.txt and from the near-relatives
   (Felix / Tara).

7. **NICE: thumbnail.** The hook "Like 2×3×17?" repeats the figure beside it word for word, so the thumb says one thing twice.
   It reads fine at phone size and shows no answer. A different short hook would add a second idea, e.g.
   `"Count Them All?"` (no word shared with the title "Products of 3 Primes in 100–200?").

## Passed
- Question card and choices are up at 7.4 s; the intro is 7.4 s; "Hi, I'm Vantee." is its own line, not the opener.
- Every caption is ≤ 2 lines. No overlaps or clipped text were seen. All math is ≥ 48 px. The lowest element is at about
  y ≈ 820 (the traps' last-trap card and the sol2 31 row), above 860.
- Title is 54 characters, hook first, ends "| AMC 8 Number Theory", no answer. The description follows §7, with "(Level 5 of 5)"
  and 7 chapters, each ≥ 10 s (shortest 18 s). `pinned_comment` is present. Duration 6:10 ≤ 7:00. `"mp4": "pending"` is correct.
- Query test: "AMC 8 product of three primes", "product of three different primes between 100 and 200" both match the title or
  the first description lines.

## Fixed
1. MUST variant-answer: done (line split, 154/105 now spoken; cues re-keyed). "just ten times seven" reworded to "Two and five make ten, and ten times seven is seventy." (voice check).
2. 13 row 78: done (line starts "With thirteen on top, seventy-eight is too small."; NC 78 added, chips shifted).
3. 11 row: done (" The rest are too big." appended).
4. Choice E: done (new line split into 2; rows 14 x 11 / 22 x 7, "both = 154" chip).
5. Trap summary rows: done (14-3, 14-2, 14+2, 14-1 now at lineEnd of their line).
6. Intro hook: done ("How many of his products can land from...").
7. Thumb: done ("Count Them All?"); hooks.txt line updated.
Duration 6:26 (11583 frames); meta.json chapters re-timed.
